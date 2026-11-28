import fs from 'node:fs'
import path from 'node:path'

const themePath = path.resolve('tokens/theme.json')
const outPath = path.resolve('tokens/theme.css')

const theme = JSON.parse(fs.readFileSync(themePath, 'utf-8'))

function flatten(obj, prefix = '') {
  let result = ''
  for (const [key, value] of Object.entries(obj)) {
    const newPrefix = prefix ? `${prefix}-${key}` : key
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      result += flatten(value, newPrefix)
    } else if (Array.isArray(value)) {
      result += `  --font-${newPrefix}: ${value.join(', ')};\n`
    } else {
      result += `  --color-${newPrefix}: ${value};\n`
    }
  }
  return result
}

// Skip top-level "colors" and "fontFamily" keys in the variable names
let css = ':root {\n'
for (const [topKey, topValue] of Object.entries(theme)) {
  if (typeof topValue === 'object' && topValue !== null) {
    for (const [key, value] of Object.entries(topValue)) {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        for (const [subKey, subValue] of Object.entries(value)) {
          if (Array.isArray(subValue)) {
            css += `  --font-${key}-${subKey}: ${subValue.join(', ')};\n`
          } else {
            css += `  --color-${key}-${subKey}: ${subValue};\n`
          }
        }
      } else if (Array.isArray(value)) {
        css += `  --font-${key}: ${value.join(', ')};\n`
      } else {
        css += `  --color-${key}: ${value};\n`
      }
    }
  }
}
css += '}'

fs.writeFileSync(outPath, css)
console.log(`Generated ${outPath}`)