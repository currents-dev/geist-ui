/*
  Heuristic codemod to remove defaultProps from function components and move defaults into parameter destructuring.
  - Scans components/**/*.tsx
  - Extracts `const defaultProps = { ... }`
  - Removes `Component.defaultProps = defaultProps`
  - Injects defaults into the first parameter object destructuring
  NOTE: This is heuristic and assumes one component per file uses `defaultProps`.
*/

const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..', '..')
const componentsDir = path.join(root, 'components')

/** @param {string} filePath */
function processFile(filePath) {
  let src = fs.readFileSync(filePath, 'utf8')

  const defaultPropsMatch = src.match(/const\s+defaultProps\s*=\s*\{([\s\S]*?)\}\s*;?/)
  if (!defaultPropsMatch) return false

  const defaultsBlock = defaultPropsMatch[1]
  /** @type {Record<string,string>} */
  const defaults = {}
  // Parse lines like: key: value, possibly with type assertions
  const propRegex = /(\w+)\s*:\s*([^,\n]+)(?:,|$)/g
  let m
  while ((m = propRegex.exec(defaultsBlock)) !== null) {
    const key = m[1]
    let value = m[2].trim()
    // Strip TS assertions: `as Type` (greedy to line end or comma)
    value = value.replace(/\s+as\s+[^,\n}]+/g, '').trim()
    defaults[key] = value
  }

  // Remove defaultProps declaration
  src = src.replace(/\n?const\s+defaultProps\s*=\s*\{[\s\S]*?\}\s*;?\n?/, '\n')

  // Remove assignment `Component.defaultProps = defaultProps`
  src = src.replace(/\n?[A-Za-z0-9_$.]+\.defaultProps\s*=\s*defaultProps\s*;?\n?/, '\n')

  // Find the parameter destructuring of the first arrow/function component
  // Match `= ({ ... }) =>` or `function Name({ ... })` patterns
  const arrowMatch = /\=\s*\(\{([\s\S]*?)\}\s*\)\s*=>/.exec(src)
  const funcMatch = /function\s+[A-Za-z0-9_$]+\s*\(\{([\s\S]*?)\}\s*:[^)]*\)\s*\{/.exec(src)

  /** @type {{start:number,end:number,body:string}|null} */
  let params = null
  if (arrowMatch) {
    const start = arrowMatch.index
    const body = arrowMatch[1]
    // Compute bounds of the { ... } we captured
    const pre = src.slice(0, start)
    const openIdx = src.indexOf('({', start) + 2
    const closeIdx = src.indexOf('})', openIdx)
    params = { start: openIdx, end: closeIdx, body }
  } else if (funcMatch) {
    const start = funcMatch.index
    const body = funcMatch[1]
    const pre = src.slice(0, start)
    const openIdx = src.indexOf('({', start) + 2
    const closeIdx = src.indexOf('})', openIdx)
    params = { start: openIdx, end: closeIdx, body }
  }

  if (!params) return false

  let newBody = params.body

  // For each default key, add default in destructuring if present
  for (const [key, value] of Object.entries(defaults)) {
    const keyRegex = new RegExp(`(^|[\n\r\s,{])${key}(\s*[,}\n\r])`) // naked key
    const hasDefaultRegex = new RegExp(`\b${key}\b\s*=`)
    if (hasDefaultRegex.test(newBody)) continue
    if (keyRegex.test(newBody)) {
      // Replace only the first occurrence of naked key (not already defaulted)
      newBody = newBody.replace(new RegExp(`\b${key}\b`), `${key} = ${value}`)
    } else {
      // If key not listed in destructuring, append it
      const trimmed = newBody.trim()
      if (trimmed.length === 0) newBody = `${key} = ${value}`
      else newBody = `${newBody.replace(/\s*$/, '')}, ${key} = ${value}`
    }
  }

  // Remove `& typeof defaultProps` from the parameter type if present
  src = src.replace(/&\s*typeof\s+defaultProps/g, '')

  // Write back the modified parameter body
  src = src.slice(0, params.start) + newBody + src.slice(params.end)

  fs.writeFileSync(filePath, src, 'utf8')
  return true
}

function walkDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walkDir(full)
    } else if (entry.isFile() && full.endsWith('.tsx')) {
      try {
        const changed = processFile(full)
        if (changed) console.log('Updated defaults:', path.relative(root, full))
      } catch (e) {
        console.warn('Failed to process:', full, e.message)
      }
    }
  }
}

walkDir(componentsDir)
console.log('Done scanning components for defaultProps.')


