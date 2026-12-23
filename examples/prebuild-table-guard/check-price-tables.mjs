/**
 * 构建期复杂价格表静态规范门禁（零依赖可运行示范版）
 *
 * 设计目的：
 * 在多模块 B 端系统中，将「价格/报价明细表必须复用公共语义样式、禁止散落内联对齐与私有覆盖」
 * 固化为 prebuild 硬卡点，替代低效且容易遗漏的人工 Code Review。
 *
 * 生产项目可结合 @vue/compiler-sfc + postcss 做全量 AST 解析；
 * 本示例保持零外部依赖，方便任何 Node 18+ 环境克隆后直接运行与二次扩展。
 */

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ALLOWED_COLUMN_ROLES = ['text', 'amount', 'number', 'enum', 'action', 'control']
const LONG_TEXT_LABELS = /^(?:产品名称|服务名称|供应商名称|起点.*|终点.*|适用区域|备注|费用说明)$/
const FORBIDDEN_CSS_PROPS = /^(?:text-align|vertical-align|font-variant-numeric|padding(?:-top|-bottom)?)$/

function lineOf(source, index) {
  return source.slice(0, index).split('\n').length
}

function getAttr(tagAttrs, name) {
  const m = tagAttrs.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`))
  return m ? (m[1] ?? m[2] ?? '') : undefined
}

function hasBoundAttr(tagAttrs, names) {
  return names.some((n) => new RegExp(`(?:^|\\s)(?::|v-bind:)${n}\\s*=`).test(tagAttrs))
}

function hasStaticAttr(tagAttrs, names) {
  return names.some((n) => new RegExp(`(?:^|\\s)${n}\\s*=`).test(tagAttrs))
}

/**
 * 审查单个 Vue SFC 源码中的价格明细表规范
 * @param {string} source Vue 文件完整源码
 * @param {string} filename 相对路径，用于错误定位
 * @returns {{ tableCount: number, issues: Array<{ file: string, line: number, message: string }> }}
 */
export function inspectPriceTables(source, filename) {
  const issues = []
  let tableCount = 0

  const templateMatch = source.match(/<template\b[^>]*>([\s\S]*?)<\/template>/)
  if (!templateMatch) return { tableCount, issues }

  const templateBody = templateMatch[1]
  const templateStartOffset = templateMatch.index + templateMatch[0].indexOf(templateBody)

  // 定位 <el-table ...> ... </el-table>（示范版按非嵌套价格表匹配）
  const tableRegex = /<el-table\b([^>]*)>([\s\S]*?)<\/el-table>/g
  let tableMatch
  while ((tableMatch = tableRegex.exec(templateBody)) !== null) {
    const tableAttrs = tableMatch[1]
    const tableInner = tableMatch[2]
    const tableAbsOffset = templateStartOffset + tableMatch.index
    const classes = (getAttr(tableAttrs, 'class') || '').split(/\s+/).filter(Boolean)

    // 识别规则：显式声明 price-detail-table 或绑定价格数据源
    const isPriceTable = classes.includes('price-detail-table')
      || /(?:priceList|regionPriceList|quotationRows|feeItems)/.test(tableAttrs)
    if (!isPriceTable) continue

    tableCount += 1

    if (!classes.includes('price-detail-table')) {
      issues.push({
        file: filename,
        line: lineOf(source, tableAbsOffset),
        message: '价格明细表未接入 price-detail-table 公共样式入口'
      })
    }

    if (hasBoundAttr(tableAttrs, ['cell-style', 'header-cell-style'])) {
      issues.push({
        file: filename,
        line: lineOf(source, tableAbsOffset),
        message: '价格明细表不得通过 cell-style / header-cell-style 绕过公共样式'
      })
    }

    // 检查所有列定义
    const colRegex = /<el-table-column\b([^>]*?)(?:\/>|>)/g
    let colMatch
    while ((colMatch = colRegex.exec(tableInner)) !== null) {
      const colAttrs = colMatch[1]
      const colAbsOffset = tableAbsOffset + tableMatch[0].indexOf(tableInner) + colMatch.index
      const label = getAttr(colAttrs, 'label') || getAttr(colAttrs, 'prop') || '(动态列/控制列)'
      const className = getAttr(colAttrs, 'class-name') || ''
      const roles = className.split(/\s+/).filter((v) => v.startsWith('price-detail-table__'))

      if (roles.length !== 1 || !ALLOWED_COLUMN_ROLES.includes(roles[0].slice('price-detail-table__'.length))) {
        issues.push({
          file: filename,
          line: lineOf(source, colAbsOffset),
          message: `列「${label}」必须声明唯一有效的列语义 class-name（${ALLOWED_COLUMN_ROLES.join('/')}）`
        })
      }

      if (LONG_TEXT_LABELS.test(label) && !roles.includes('price-detail-table__text')) {
        issues.push({
          file: filename,
          line: lineOf(source, colAbsOffset),
          message: `长文本列「${label}」必须声明 price-detail-table__text 语义`
        })
      }

      if (hasStaticAttr(colAttrs, ['align', 'header-align'])
        || hasBoundAttr(colAttrs, ['align', 'header-align', 'class-name', 'label-class-name', 'style'])) {
        issues.push({
          file: filename,
          line: lineOf(source, colAbsOffset),
          message: `列「${label}」不得覆盖公共对齐属性或动态替换列语义`
        })
      }

      const inlineStyle = getAttr(colAttrs, 'style') || ''
      if (/text-align|vertical-align/.test(inlineStyle)) {
        issues.push({
          file: filename,
          line: lineOf(source, colAbsOffset),
          message: `列「${label}」不得通过内联 style 覆盖公共对齐`
        })
      }
    }
  }

  // 检查 <style> 区块内是否私有覆盖了表格对齐或间距
  if (tableCount > 0) {
    const styleRegex = /<style\b[^>]*>([\s\S]*?)<\/style>/g
    let styleMatch
    while ((styleMatch = styleRegex.exec(source)) !== null) {
      const styleBody = styleMatch[1]
      const styleStartOffset = styleMatch.index + styleMatch[0].indexOf(styleBody)
      // 剥离块注释与行注释（保留换行以维持准确行号）
      const cleaned = styleBody.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, (m) => m.replace(/[^\r\n]/g, ' '))
      const ruleRegex = /([^{}]+)\{([^{}]+)\}/g
      let ruleMatch
      while ((ruleMatch = ruleRegex.exec(cleaned)) !== null) {
        const selector = ruleMatch[1].trim()
        const body = ruleMatch[2]
        const touchesTableCell = /(?:price-detail-table|el-table__cell|\.cell\b|\b(?:th|td)\b)/.test(selector)
        if (!touchesTableCell) continue

        const declRegex = /([a-zA-Z-]+)\s*:\s*([^;]+);?/g
        let declMatch
        while ((declMatch = declRegex.exec(body)) !== null) {
          const prop = declMatch[1].trim()
          if (FORBIDDEN_CSS_PROPS.test(prop)) {
            const declOffset = styleStartOffset + ruleMatch.index + ruleMatch[0].indexOf(body) + declMatch.index
            issues.push({
              file: filename,
              line: lineOf(source, declOffset),
              message: `模块私有样式不得覆盖价格表格的 ${prop}（选择器：${selector}）`
            })
          }
        }
      }
    }
  }

  return { tableCount, issues }
}

export function scanTargets(targets, cwd = process.cwd()) {
  const files = []
  function collect(targetPath) {
    const abs = resolve(cwd, targetPath)
    const st = statSync(abs)
    if (st.isFile() && abs.endsWith('.vue')) {
      files.push(abs)
    } else if (st.isDirectory()) {
      for (const entry of readdirSync(abs, { withFileTypes: true })) {
        if (entry.name === 'node_modules' || entry.name === '.git') continue
        collect(resolve(abs, entry.name))
      }
    }
  }
  targets.forEach(collect)

  let tableCount = 0
  const issues = []
  for (const abs of files) {
    const rel = relative(cwd, abs).replaceAll('\\', '/')
    const res = inspectPriceTables(readFileSync(abs, 'utf8'), rel)
    tableCount += res.tableCount
    issues.push(...res.issues)
  }
  return { fileCount: files.length, tableCount, issues }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cliTargets = process.argv.slice(2)
  const targets = cliTargets.length ? cliTargets : ['src']
  const { fileCount, tableCount, issues } = scanTargets(targets)
  for (const item of issues) {
    console.error(`[BLOCKED] ${item.file}:${item.line} ${item.message}`)
  }
  console.log(`价格表格门禁检查完成：扫描 ${fileCount} 个文件，命中 ${tableCount} 张价格表，发现 ${issues.length} 个问题`)
  if (issues.length > 0) process.exitCode = 1
}
