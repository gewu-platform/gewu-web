import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { extractObjectKey, moveChainItem, validateFallbackChain, shouldPrefillCapabilities } from '../src/utils/model.js'

describe('extractObjectKey（预签名 URL → object key）', () => {
  it('去除桶名第一段', () => {
    assert.equal(
      extractObjectKey('https://test.minio.example/campus/chat/20261204/abc.png?X-Amz-Algorithm=AWS4'),
      'chat/20261204/abc.png'
    )
  })
  it('非法 URL 原样返回', () => {
    assert.equal(extractObjectKey('::::not-a-url'), '::::not-a-url')
  })
})

describe('moveChainItem（fallback 链顺序调整）', () => {
  const chain = ['a', 'b', 'c']
  it('上移交换', () => {
    assert.deepEqual(moveChainItem(chain, 1, -1), ['b', 'a', 'c'])
  })
  it('下移交换', () => {
    assert.deepEqual(moveChainItem(chain, 0, 1), ['b', 'a', 'c'])
  })
  it('边界不动（首上移/尾下移）', () => {
    assert.deepEqual(moveChainItem(chain, 0, -1), chain)
    assert.deepEqual(moveChainItem(chain, 2, 1), chain)
  })
  it('原数组不被突变', () => {
    moveChainItem(chain, 0, 1)
    assert.deepEqual(chain, ['a', 'b', 'c'])
  })
})

describe('validateFallbackChain（与后端 LlmProviderService 同规则）', () => {
  const existing = new Set(['newapi', 'volc'])
  it('成员不存在 → 报错', () => {
    assert.match(validateFallbackChain(['ghost'], existing, 'newapi'), /不存在/)
  })
  it('包含自身 → 报错', () => {
    assert.match(validateFallbackChain(['newapi'], existing, 'newapi'), /自身/)
  })
  it('重复 → 报错', () => {
    assert.match(validateFallbackChain(['volc', 'volc'], existing, 'newapi'), /重复/)
  })
  it('合法链 → null', () => {
    assert.equal(validateFallbackChain(['volc'], existing, 'newapi'), null)
  })
})

describe('shouldPrefillCapabilities（catalog 预填条件）', () => {
  it('编辑模式不预填', () => {
    assert.equal(shouldPrefillCapabilities({ isEdit: true, providerType: 'chat', currentCaps: ['text'] }), false)
  })
  it('非 chat 不预填', () => {
    assert.equal(shouldPrefillCapabilities({ isEdit: false, providerType: 'embedding', currentCaps: ['text'] }), false)
  })
  it('默认 text 才预填', () => {
    assert.equal(shouldPrefillCapabilities({ isEdit: false, providerType: 'chat', currentCaps: ['text'] }), true)
    assert.equal(shouldPrefillCapabilities({ isEdit: false, providerType: 'chat', currentCaps: ['text', 'image'] }), false)
  })
})
