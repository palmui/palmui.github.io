import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { classifyAudit, recordComponentAudit, validateComponentAudits } from './audit-component-tree.mjs'

const report = (counts = {}, total = 1) => {
  const vulnerabilities = {info:0,low:0,moderate:0,high:0,critical:0,...counts}
  vulnerabilities.total = Object.values(vulnerabilities).reduce((a,b)=>a+b,0)
  return {auditReportVersion:2,metadata:{vulnerabilities,dependencies:{total}}}
}
test('classify real findings separately from malformed or unsuccessful audits',()=>{
  assert.equal(classifyAudit(report(),0,1).status,'pass')
  assert.equal(classifyAudit(report({moderate:2}),0,1).status,'pass')
  assert.equal(classifyAudit(report({high:1}),1,1).status,'vulnerable')
  assert.equal(classifyAudit(report({critical:1}),0,1).status,'vulnerable')
  assert.equal(classifyAudit(report(),1,1).status,'audit-error')
  assert.equal(classifyAudit(report({},0),0,1).status,'invalid-report')
  assert.equal(classifyAudit(report({},0),0,0).status,'pass')
  assert.equal(classifyAudit({error:{code:'E503'}},1).status,'invalid-report')
  assert.equal(classifyAudit({auditReportVersion:2,metadata:{dependencies:{total:1},vulnerabilities:{total:0}}},0).status,'invalid-report')
})
test('archive exact tree and reports and reject mismatched installed versions',()=>{
  const cwd=mkdtempSync(join(tmpdir(),'palm-audit-test-')),output=join(cwd,'reports'),dep=join(cwd,'node_modules','example')
  try {
    mkdirSync(dep,{recursive:true})
    writeFileSync(join(dep,'package.json'),JSON.stringify({name:'example',version:'1.0.0'}))
    writeFileSync(join(cwd,'package-lock.json'),JSON.stringify({lockfileVersion:3,packages:{'':{name:'fixture'},'node_modules/example':{version:'1.0.0'}}}))
    const base={name:'core',repository:'palmui/core',revision:'abc',cwd,output,npm:'npm'}
    const execute=(_,args,options)=>{assert.ok(args.includes('--include=dev'));assert.equal(options.cwd,cwd);return {status:0,stdout:JSON.stringify(report()),stderr:''}}
    assert.equal(recordComponentAudit({...base,execute}).status,'pass')
    assert.equal(JSON.parse(readFileSync(join(output,'core.lock.json'),'utf8')).packages['node_modules/example'].version,'1.0.0')
    assert.equal(recordComponentAudit({...base,execute:()=>({status:1,stdout:'not json',stderr:'registry failed'})}).status,'audit-error')
    writeFileSync(join(dep,'package.json'),JSON.stringify({name:'example',version:'2.0.0'}))
    assert.equal(recordComponentAudit({...base,execute:()=>{throw new Error('must not execute')}}).status,'audit-error')
  }finally{rmSync(cwd,{recursive:true,force:true})}
})
test('component summary rejects missing, duplicate, stale and unsuccessful evidence',()=>{
  const expected={core:{repository:'palmui/core',revision:'abc'},vue:{repository:'palmui/vue',revision:'def'}}
  const core={name:'core',...expected.core,status:'pass'},vue={name:'vue',...expected.vue,status:'pass'}
  assert.equal(validateComponentAudits(expected,[core,vue]),2)
  for(const rows of [[core],[core,core,vue],[core,{...vue,revision:'old'}],[core,{...vue,status:'vulnerable'}]]) assert.throws(()=>validateComponentAudits(expected,rows))
})
