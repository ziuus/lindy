import test from "node:test";
import assert from "node:assert/strict";
import { inspectFixture, reviewProfile } from "./profile-plan.mjs";
const row = (source,target) => ({ source,target,sourceState:"directory-confirmed",targetState:"empty-directory-confirmed" });
const base = () => ({
 tableText: "UUID=fake-root / ext4 defaults 0 1\nUUID=fake-home /home ext4 defaults 0 2\nUUID=fake-swap none swap sw 0 0\n",
 id:"fixture-demo", linuxHome:"/home/example", windowsRoot:"/mnt/fixture", volumeState:"clean-writable-verified",
 mappings:[row("/mnt/fixture/Users/Test/Documents","/home/example/Documents")]
});
function blocked(overrides,reason) {
 const result=reviewProfile({...base(),...overrides});
 assert.equal(result.status,"blocked"); assert.equal(result.executionAuthorized,false); assert.equal(result.writes,0);
 assert.ok(result.reasons.some(value=>value.startsWith(reason)),JSON.stringify(result)); return result;
}
test("ordinary root and home mount entries do not block valid fixture",()=>{const v=reviewProfile(base());assert.equal(v.status,"reviewable");assert.deepEqual(v.reasons,[]);assert.equal(v.executionAuthorized,false);assert.equal(v.writes,0);});
test("unknown, dirty, hibernated and read-only volume states fail closed",()=>{for(const state of [undefined,"unknown","dirty","hibernated","read-only"]) blocked({volumeState:state},"volume-state-not-verified");});
test("empty and missing mappings fail closed",()=>{for(const mappings of [null,[],undefined])blocked({mappings},"no-mappings");});
test("unknown directory and nonempty targets fail closed",()=>{for(const targetState of ["unknown","non-empty","symlink",undefined])blocked({mappings:[{...base().mappings[0],targetState}]},"directory-state-unverified");});
test("duplicate target uses normalized lexical path",()=>{blocked({mappings:[base().mappings[0],row("/mnt/fixture/Other","/home/example//Documents/")]},"duplicate-or-nested-target");});
test("nested mappings fail closed",()=>{blocked({mappings:[base().mappings[0],row("/mnt/fixture/Other","/home/example/Documents/Nested")]},"duplicate-or-nested-target");});
test("unmanaged existing exact target blocks plan",()=>{blocked({tableText:base().tableText+"/fake /home/example/Documents none bind 0 0\n"},"existing-mount-target");});
test("escaped spaces in existing targets match actual path",()=>{const r=blocked({tableText:base().tableText+"/fake /home/example/My\\040Documents none bind 0 0\n",mappings:[row("/mnt/fixture/Other","/home/example/My Documents")]},"existing-mount-target");assert.equal(r.mappings[0].target,"/home/example/My Documents");});
test("existing mount below target would be obscured",()=>{blocked({tableText:base().tableText+"/fake /home/example/Documents/Nested none bind 0 0\n"},"existing-mount-target");});
test("existing mount ancestor under profile home is ambiguous",()=>{blocked({tableText:base().tableText+"/fake /home/example/Documents none bind 0 0\n",mappings:[row("/mnt/fixture/Other","/home/example/Documents/Nested")]},"nested-existing-mount-target");});
test("duplicate profile id is detected even with other targets",()=>{blocked({tableText:base().tableText+"# lindy BEGIN: fixture-demo\n/fake /home/example/Old none bind 0 0\n# lindy END: fixture-demo\n"},"existing-profile-id");});
test("mismatched and nested markers fail closed",()=>{for(const tableText of ["# lindy BEGIN: alpha\n# lindy END: beta\n","# lindy BEGIN: alpha\n# lindy BEGIN: beta\n# lindy END: beta\n","# lindy BEGIN: alpha\n"]) assert.equal(reviewProfile({...base(),tableText}).status,"blocked");});
test("marker repeated in disjoint blocks is ambiguous",()=>{blocked({tableText:"# lindy BEGIN: alpha\n# lindy END: alpha\n# lindy BEGIN: alpha\n# lindy END: alpha\n"},"ambiguous-block");});
test("unsupported table syntax does not silently pass",()=>{for(const tableText of ["bad row","/fake /home/example/Foo\\777 none bind 0 0",null]) assert.equal(reviewProfile({...base(),tableText}).status,"blocked");});
test("reject lexical traversal, root equality and sibling prefix escapes",()=>{for(const [source,target] of [["/mnt/fixture/../else","/home/example/Documents"],["/mnt/fixture-other/source","/home/example/Documents"],["/mnt/fixture","/home/example/Documents"],["/mnt/fixture/A","/home/example"],["/mnt/fixture/A","/home/example-other/Docs"]])blocked({mappings:[row(source,target)]},"mapping-outside-profile-roots");});
test("reject control characters in paths and invalid identifiers",()=>{blocked({id:"../bad"},"invalid-profile-id");blocked({mappings:[row("/mnt/fixture/A","/home/example/Docs\nOther")]},"mapping-outside-profile-roots");});
test("review is deterministic and does not mutate observations",()=>{const input=base();input.mappings.push(row("/mnt/fixture/A","/home/example/A"));const before=JSON.stringify(input);const one=reviewProfile(input);assert.deepEqual(one,reviewProfile(input));assert.equal(JSON.stringify(input),before);assert.equal(one.mappings[0].target,"/home/example/A");});
test("recognized escape decoding preserves literal backslash",()=>{const inv=inspectFixture("/fake /home/example/Some\\134Name none bind 0 0\n");assert.deepEqual(inv.errors,[]);assert.equal(inv.targets[0].path,"/home/example/Some\\Name");});
