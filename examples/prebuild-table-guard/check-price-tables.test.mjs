import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inspectPriceTables } from './check-price-tables.mjs'

const here = dirname(fileURLToPath(import.meta.url))

test('合规价格明细表应以 0 问题通过构建门禁', () => {
  const source = readFileSync(resolve(here, 'fixtures/GoodPriceTable.vue'), 'utf8')
  const result = inspectPriceTables(source, 'fixtures/GoodPriceTable.vue')
  assert.equal(result.tableCount, 1)
  assert.deepEqual(result.issues, [])
})

test('违规价格明细表应精确拦截 cell-style、错配语义、内联 align 与私有 CSS 覆盖', () => {
  const source = readFileSync(resolve(here, 'fixtures/BadPriceTable.vue'), 'utf8')
  const result = inspectPriceTables(source, 'fixtures/BadPriceTable.vue')
  assert.equal(result.tableCount, 1)

  const messages = result.issues.map((i) => i.message)
  assert.ok(messages.some((m) => m.includes('cell-style')))
  assert.ok(messages.some((m) => m.includes('服务名称') && m.includes('price-detail-table__text')))
  assert.ok(messages.some((m) => m.includes('基础单价') && m.includes('必须声明唯一有效的列语义')))
  assert.ok(messages.some((m) => m.includes('基础单价') && m.includes('不得覆盖公共对齐')))
  assert.ok(messages.some((m) => m.includes('备注') && m.includes('内联 style')))
  assert.ok(messages.some((m) => m.includes('text-align')))
  assert.ok(messages.some((m) => m.includes('padding-top')))
})

test('非价格普通业务表格不应被误拦截', () => {
  const ordinary = `
<template>
  <el-table :data="userRows">
    <el-table-column prop="name" label="姓名" align="center" />
  </el-table>
</template>`
  const result = inspectPriceTables(ordinary, 'UserTable.vue')
  assert.equal(result.tableCount, 0)
  assert.deepEqual(result.issues, [])
})
