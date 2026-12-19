import { existsSync } from 'node:fs'
import { validateSupabaseConfiguration } from '../src/utils/configuration.ts'

if (existsSync('.env.local')) process.loadEnvFile('.env.local')
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = process.env
const problem = validateSupabaseConfiguration(url, key)
if (problem) {
  console.error(`Backend check unavailable. ${problem} See docs/SUPABASE_SETUP.md.`)
  process.exit(2)
}
for(const endpoint of ['/auth/v1/settings','/rest/v1/equities?select=symbol&limit=1']) {
  try {
    const response=await fetch(new URL(endpoint,url),{headers:{apikey:key},signal:AbortSignal.timeout(15000)})
    const body=await response.json()
    const settings = endpoint.includes('settings')
    const expectedDenial = !settings && [401,403].includes(response.status) && body.code === '42501'
    console.log(JSON.stringify({endpoint,status:response.status,...(settings
      ? {emailEnabled:body.external?.email,googleEnabled:body.external?.google,signupDisabled:body.disable_signup}
      : {code:body.code??null,expectedAnonymousDenial:expectedDenial})}))
    if (settings ? !response.ok : !expectedDenial) process.exitCode = 1
  }catch(error){console.log(JSON.stringify({endpoint,error:error.name,message:'Hosted endpoint could not be reached'}));process.exitCode=1}
}
