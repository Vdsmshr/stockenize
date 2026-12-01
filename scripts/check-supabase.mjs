import { readFileSync } from 'node:fs'
const env=Object.fromEntries(readFileSync('.env.local','utf8').split(/\r?\n/).filter(l=>l.includes('=')).map(l=>{const i=l.indexOf('=');return[l.slice(0,i),l.slice(i+1)]}))
for(const endpoint of ['/auth/v1/settings','/rest/v1/equities?select=symbol&limit=1']) {
  try {
    const response=await fetch(env.VITE_SUPABASE_URL+endpoint,{headers:{apikey:env.VITE_SUPABASE_PUBLISHABLE_KEY},signal:AbortSignal.timeout(15000)})
    const body=await response.json()
    console.log(JSON.stringify({endpoint,status:response.status,...(endpoint.includes('settings')?{emailEnabled:body.external?.email,googleEnabled:body.external?.google,signupDisabled:body.disable_signup}:{code:body.code??null})}))
  }catch(error){console.log(JSON.stringify({endpoint,error:error.name,message:'Hosted endpoint could not be reached'}))}
}
