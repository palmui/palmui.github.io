import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkExports, checkGraph, checkInstalledPackages } from './check-packages.mjs'

const manifest = (name, dependencies = {}, extra = {}) => ({name,version:'0.1.0',dependencies,exports:{'.':'./index.js'},...extra})
const graph = (...items) => new Map(items.map(item=>[item.name,item]))
const owner = '@palmui/core', family = '@palmui/forms', vue = '@palmui/vue-forms'

test('independent packages and adapters form a directed acyclic graph',()=>{
  const result=checkGraph(graph(manifest(owner),manifest(family,{[owner]:'^0.1.0'}),manifest(vue,{[family]:'^0.1.0',vue:'^3.5.0'})))
  assert.deepEqual(result.get(vue),[family])
})
test('cycles, missing owners and Vue runtime edges are rejected',()=>{
  assert.throws(()=>checkGraph(graph(manifest(owner,{[family]:'*'}),manifest(family,{[owner]:'*'}))),/dependency cycle/)
  assert.throws(()=>checkGraph(graph(manifest(family,{[owner]:'*'}))),/undeclared package owner/)
  for(const name of ['vue','@vue/runtime-core',vue]) {
    assert.throws(()=>checkGraph(graph(manifest(family,{},{peerDependencies:{[name]:'*'}}))),/Vue runtime/)
  }
  assert.doesNotThrow(()=>checkGraph(graph(manifest(family,{},{devDependencies:{vue:'*'}}))))
})
function fixture(t) {
  const root=mkdtempSync(join(tmpdir(),'palmui-package-check-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  return root
}
test('checks conditional exports, wildcard files and missing targets',t=>{
  const root=fixture(t)
  mkdirSync(join(root,'themes'))
  writeFileSync(join(root,'index.js'),'')
  writeFileSync(join(root,'index.d.ts'),'')
  writeFileSync(join(root,'themes','midnight.json'),'{}')
  const data=manifest(owner,{},{exports:{'.':{types:'./index.d.ts',import:'./index.js'},'./themes/*.json':'./themes/*.json'}})
  assert.equal(checkExports(root,data),3)
  assert.throws(()=>checkExports(root,manifest(owner,{},{exports:{'.':'./missing.js'}})),/Missing export/)
  assert.throws(()=>checkExports(root,manifest(owner,{},{exports:{'.':'./../outside.js'}})),/escapes/)
  assert.throws(()=>checkExports(root,manifest(owner,{},{exports:{'./x/*':'./themes/*.txt'}})),/Empty export pattern/)
})
test('checks installed package identity and rejects nested duplicate owners',t=>{
  const root=fixture(t)
  function put(dir,data){
    mkdirSync(dir,{recursive:true})
    writeFileSync(join(dir,'package.json'),JSON.stringify(data))
    writeFileSync(join(dir,'index.js'),'')
  }
  put(root,{name:'gallery',dependencies:{[owner]:'*',[family]:'*'}})
  const core=join(root,'node_modules',owner),forms=join(root,'node_modules',family)
  put(core,manifest(owner))
  put(forms,manifest(family,{[owner]:'*'}))
  assert.deepEqual(checkInstalledPackages(root),{packages:2,native:2,adapters:0,edges:1,exportTargets:2})
  put(join(forms,'node_modules',owner),manifest(owner))
  assert.throws(()=>checkInstalledPackages(root),/second installed copy/)
})

test('optional absent peers are allowed and optional edges do not create required cycles', () => {
  const optional = {peerDependencies:{[family]:'*'},peerDependenciesMeta:{[family]:{optional:true}}}
  assert.deepEqual(checkGraph(graph(manifest(owner,{},optional))).get(owner),[])
  assert.doesNotThrow(()=>checkGraph(graph(manifest(owner,{},optional),manifest(family,{[owner]:'*'}))))
  assert.throws(()=>checkGraph(graph(manifest(owner,{[family]:'*'},optional))),/undeclared package owner/)
  assert.doesNotThrow(()=>checkGraph(graph(manifest(owner,{[family]:'*'},{optionalDependencies:{[family]:'*'}}))))
})

test('legacy entry fields must exist, and repeated wildcard substitutions must agree', t => {
  const root=fixture(t)
  writeFileSync(join(root,'index.js'),'')
  assert.throws(()=>checkExports(root,manifest(owner,{},{main:'missing.js'})),/Missing export/)
  assert.throws(()=>checkExports(root,manifest(owner,{},{types:'./missing.d.ts'})),/Missing export/)
  mkdirSync(join(root,'themes','paper'),{recursive:true})
  writeFileSync(join(root,'themes','paper','other.json'),'{}')
  const data=manifest(owner,{},{exports:{'./themes/*':'./themes/*/*.json'}})
  assert.throws(()=>checkExports(root,data),/Empty export pattern/)
  writeFileSync(join(root,'themes','paper','paper.json'),'{}')
  assert.equal(checkExports(root,data),1)
})

test('an absent optional peer is valid but a hidden nested optional owner is rejected',t=>{
  const root=fixture(t)
  const put=(dir,data)=>{mkdirSync(dir,{recursive:true});writeFileSync(join(dir,'package.json'),JSON.stringify(data));writeFileSync(join(dir,'index.js'),'')}
  put(root,{name:'gallery',dependencies:{[owner]:'*'}})
  const core=join(root,'node_modules',owner)
  put(core,manifest(owner,{},{peerDependencies:{[family]:'*'},peerDependenciesMeta:{[family]:{optional:true}}}))
  assert.deepEqual(checkInstalledPackages(root),{packages:1,native:1,adapters:0,edges:0,exportTargets:1})
  put(join(core,'node_modules',family),manifest(family))
  assert.throws(()=>checkInstalledPackages(root),/undeclared owner/)
})
