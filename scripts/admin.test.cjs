// Run from the repository root with node --test scripts/admin.test.cjs
const { test } = require('node:test')
const assert = require('node:assert/strict')
const ts = require('typescript')
const fs = require('node:fs')
const path = require('node:path')

// Load local TS modules in isolation, without Next.js, cookies or database credentials.
function load(file, env = {}) {
  const source = fs.readFileSync(file + '.ts', 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  })
  const exports = {}
  function resolve(id) {
    if (id === 'node:crypto') return require(id)
    if (['server-only', 'next/headers', './admin-store'].includes(id)) return {}
    return load(id.startsWith('@/') ? id.slice(2) : path.join(path.dirname(file), id), env)
  }
  new Function('exports','require','process',outputText)(exports,resolve,{env})
  return exports
}
test('inbox search respects status filters after changes', () => {
  const { visibleMessages } = load('lib/admin-inbox')
  const messages = [
    {id:'a',name:'Owner',email:'hello@example.org',message:'Question about Python',subject:'Interview',status:'new'},
    {id:'b',name:'Team',email:'team@example.org',message:'Archived',subject:'Archive',status:'archived'}
  ]
  assert.equal(visibleMessages(messages,'new','PYTHON').length,1)
  assert.equal(visibleMessages(messages,'active','team').length,0)
  assert.equal(visibleMessages(messages,'archived','team')[0].id,'b')
  assert.equal(visibleMessages(messages,'all','example.org').length,2)
  messages[0].status = 'read'
  assert.equal(visibleMessages(messages,'new','').length,0)
  assert.equal(visibleMessages(messages,'active','')[0].id,'a')
})
const {defaultContent, validateContent} = load('lib/admin-content')
test('legacy records load without migration', () => {
  const {career, ...legacy} = structuredClone(defaultContent)
  assert.deepEqual(validateContent(legacy).career,career)
})
test('career edits survive serialization and validation', () => {
  const data = validateContent(defaultContent)
  data.career.resume = 'https://example.org/test.pdf'
  data.career.experience[0].role = 'Example'
  data.career.skills.reverse()
  assert.deepEqual(validateContent(JSON.parse(JSON.stringify(data))),data)
})
test('invalid resume links, missing roles and duplicate project URLs are rejected', () => {
  const data = structuredClone(defaultContent)
  for (const resume of ['javascript:test','http://example.com','https://user:pass@example.com']) {
    assert.throws(() => validateContent({...data, career:{...data.career, resume}}))
  }
  assert.throws(() => validateContent({...data, career:{...data.career,experience:[]}}))
  assert.throws(() => validateContent({...data, projects:[data.projects[0],data.projects[0]]}))
})
test('owner sessions expire and password changes invalidate active sessions', t => {
  const secret = () => require('node:crypto').randomBytes(32).toString('hex')
  const env = {PORTFOLIO_ADMIN_PASSWORD:secret(), PORTFOLIO_ADMIN_SESSION_SECRET:secret()}
  const auth = load('lib/admin-auth',env)
  assert.equal(auth.checkPassword('incorrect'),false)
  assert.equal(auth.checkPassword(env.PORTFOLIO_ADMIN_PASSWORD),true)
  const cookie = auth.createSession()
  assert.equal(auth.validSession(cookie),true)
  assert.equal(auth.validSession(cookie + 'x'),false)
  env.PORTFOLIO_ADMIN_PASSWORD = secret()
  assert.equal(auth.validSession(cookie),false)
  const fresh = auth.createSession()
  const future = Date.now() + 1000 * (auth.SESSION_SECONDS + 1)
  t.mock.method(Date,'now',() => future)
  assert.equal(auth.validSession(fresh),false)
})

test('verification accepts public tokens but rejects markup and invalid URLs', () => {
  const verification = 'abc_123-test-456'
  const record = validateContent({...defaultContent, verification})
  assert.equal(record.verification, verification)
  assert.throws(() => validateContent({...record, verification:'<meta content="unexpected">'}))
  const resume = '/api/resume/435cd913-823a-4813-893e-ccf00f500afd'
  record.career.resume = resume
  assert.equal(validateContent(record).career.resume, resume)
  for (const invalid of [resume+'?token=bad', '/api/resume/../admin', '//other.example/file.pdf']) {
    record.career.resume = invalid
    assert.throws(() => validateContent(record))
  }
})
