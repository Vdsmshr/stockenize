import test from 'node:test'
import assert from 'node:assert/strict'
import { createAuthService } from '../src/services/auth.api.ts'
import { applyAuthEvent,routeAccess } from '../src/utils/authState.ts'
import { friendlyError } from '../src/services/errors.ts'
import { validateSupabaseConfiguration } from '../src/utils/configuration.ts'
import { requestKey,clearRequestKeys } from '../src/utils/requestKey.ts'

const online=value=>Object.defineProperty(navigator,'onLine',{value,configurable:true})
function fixture() {
  const calls=[]
  const auth=Object.fromEntries(['signInWithPassword','signUp','resend','resetPasswordForEmail','updateUser','signOut','signInWithOAuth'].map(name=>[name,async(...args)=>{calls.push({name,args});return {data:{session:null},error:null}}]))
  return {auth,calls,service:createAuthService(()=>auth,()=> 'https://stockenize.example')}
}
test('registration/login use only Supabase Auth credentials and verified callback URL',async()=>{
  online(true);const {service,calls}=fixture()
  await service.register('person@example.invalid','fictional-test-password')
  assert.deepEqual(calls[0],{name:'signUp',args:[{email:'person@example.invalid',password:'fictional-test-password',options:{emailRedirectTo:'https://stockenize.example/auth/callback'}}]})
  await service.login('person@example.invalid','fictional-test-password')
  assert.equal(calls[1].name,'signInWithPassword')
  assert.equal('data' in calls[0].args[0].options,false,'No user-controlled privilege metadata')
})
test('recovery/update/OAuth/logout delegate to the SDK with correct options',async()=>{
  online(true);const {service,calls}=fixture()
  await service.resetPassword('person@example.invalid');await service.updatePassword('fictional-new-password');await service.google();await service.logout()
  assert.equal(calls[0].args[1].redirectTo,'https://stockenize.example/update-password?recovery=1')
  assert.deepEqual(calls[1].args,[{password:'fictional-new-password'}])
  assert.equal(calls[2].args[0].provider,'google');assert.deepEqual(calls[3].args,[{scope:'local'}])
})
test('confirmation can be resent through Supabase with the application callback', async () => {
  online(true)
  const { service, calls } = fixture()
  await service.resendConfirmation('person@example.invalid')
  assert.deepEqual(calls[0], { name: 'resend', args: [{
    type: 'signup', email: 'person@example.invalid', options: { emailRedirectTo: 'https://stockenize.example/auth/callback' },
  }] })
})
test('offline sign-in is blocked, local logout still delegates; raw service errors are not displayed',async()=>{
  online(false);const {service,calls}=fixture();await assert.rejects(service.login('a@b.test','password'),/offline/);assert.equal(calls.length,0);await service.logout();assert.equal(calls[0].name,'signOut');online(true)
  assert.equal(friendlyError({message:'database password or internal SQL exception text'}).includes('SQL'),false)
  assert.match(friendlyError({code:'invalid_credentials'}),/incorrect/)
})
test('Auth events restore and refresh session; recovery stays routed until logout',()=>{
  const seed={session:null,loading:true,error:null,recovery:false},session={user:{id:'test-id'},access_token:'test-only'}
  const restored=applyAuthEvent(seed,'INITIAL_SESSION',session);assert.equal(restored.session,session);assert.equal(restored.loading,false)
  const recovered=applyAuthEvent(restored,'PASSWORD_RECOVERY',session);assert.equal(recovered.recovery,true)
  assert.equal(applyAuthEvent(recovered,'TOKEN_REFRESHED',session).recovery,true)
  const out=applyAuthEvent(recovered,'SIGNED_OUT',null);assert.equal(out.session,null);assert.equal(out.recovery,false)
})
test('route guards block missing auth, wait for data, surface database errors and require onboarding',()=>{
  const seed={loading:false,signedIn:true,recovery:false,loaded:true,failed:false,complete:true}
  assert.equal(routeAccess({...seed,loading:true}),'auth-loading')
  assert.equal(routeAccess({...seed,signedIn:false}),'login')
  assert.equal(routeAccess({...seed,loaded:false}),'account-loading')
  assert.equal(routeAccess({...seed,failed:true}),'error')
  assert.equal(routeAccess({...seed,complete:false}),'onboarding')
  assert.equal(routeAccess({...seed,recovery:true}),'recovery')
  assert.equal(routeAccess(seed),'allowed')
})
test('missing configuration and non-publishable keys are rejected safely',()=>{
  assert.match(validateSupabaseConfiguration(),/URL/)
  assert.match(validateSupabaseConfiguration('https://project.supabase.co','sb_secret_not-allowed'),/publishable/)
  assert.match(validateSupabaseConfiguration('javascript:bad','sb_publishable_example'),/URL/)
  assert.equal(validateSupabaseConfiguration('https://project.supabase.co','sb_publishable_example'),null)
})
test('uncertain response retry keeps its intent key even if sessionStorage is unavailable',()=>{
  clearRequestKeys()
  const a=requestKey('test-user','buy:BBCA:100000:false'),b=requestKey('test-user','buy:BBCA:100000:false')
  assert.equal(a.id,b.id)
  a.complete()
  assert.notEqual(requestKey('test-user','buy:BBCA:100000:false').id,a.id)
  clearRequestKeys()
})
