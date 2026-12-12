// Only scale ingredient amounts. Package labels and pan sizes are descriptors.
const quantity = String.raw`(?:\d+ )?\d+\/\d+|\d+(?:\.\d+)?`
const prefix = new RegExp('^(Approximately |About )?(' + quantity + ')(?:\\s*(-|–|to)\\s*(' + quantity + '))? (.+)$')
const pairs = [
  'cup','egg yolk','egg white','egg','package','slice','stick','can','tortilla',
  'garlic clove','bouillon cube','pepper','hamburger bun','onion','chicken','stalk',
  'pint','carrot','lemon','container','carton','head','cucumber','crust','cake',
  'shell','handful','bar','drop','gallon','jar','square','bottle',
].map(word => [word, word+'s']).concat([
  ['box','boxes'],['loaf','loaves'],['bunch','bunches'],['bay leaf','bay leaves'],
  ['potato','potatoes'],['tomato','tomatoes'],['cake mix','cake mixes']
])
const units = new Map(pairs.flatMap(pair => pair.map(word => [word, pair])))
const noun = new RegExp('^((?:\\([^)]+\\) |(?:small|large|medium|long|whole|green|fresh|beef|celery|baked|unbaked|pie|pastry|white|lemon or yellow|German chocolate|angel food|Hershey.s candy|Hershey|\\d+-inch) )*)('+
  [...units.keys()].sort((a,b) => b.length-a.length).join('|')+')\\b')

function fraction(value, factor) {
  const [main, part] = value.split(' ')
  const fractional = part || main
  let [num,den=1] = fractional.split('/').map(Number)
  if (fractional.includes('.')) {
    den = 10 ** fractional.split('.')[1].length
    num = Math.round(num * den)
  }
  if (part) num += Number(main) * den
  if (factor === 0.5) den *= 2
  else num *= factor
  if (!den) return null
  const gcd = (a,b) => b ? gcd(b,a%b) : a
  const div = gcd(num,den)
  const whole = Math.floor(num/den)
  return num%den ? (whole ? whole+' ' : '') + (num%den)/div + '/' + den/div : String(whole)
}

export function scale(line, factor, id='') {
  const original = {text:line, manual:false}
  if (factor === 1 || line.startsWith('[')) return original
  const manual = {text:line, manual:true}
  if (line.includes('; reserve ')) {
    const parts = line.split('; reserve ').map(part=>scale(part,factor,id))
    return parts.some(part=>part.manual) ? manual : {text:parts.map(part=>part.text).join('; reserve '),manual:false}
  }
  const match = prefix.exec(line)
  if (!match || ![0.5,2].includes(factor)) return manual
  if (id === 'banana-bread' && /^(1\/2 cup butter|1 cup mashed bananas|1\/2 tsp baking soda)/.test(line)) return manual
  if (/see note|or several|half butter|or \d|\d+°|minutes?|hours?| × /i.test(line)) return manual
  const [,label='',low,,high,rest] = match
  const a = fraction(low, factor), b = high && fraction(high, factor)
  if (!a || (high && !b)) return manual
  const amount = b ? a+'–'+b : a
  const combined = rest.match(/^(cups?(?: milk)?)(,? plus )(.+)$/)
  let desc = rest
  if (combined && !/plus (more|flour)/.test(rest)) {
    const more = scale(combined[3],factor,id)
    if (more.manual) return manual
    desc = combined[1]+combined[2]+more.text
  }
  // Parenthetical equivalents are totals, unlike a weight BEFORE a package.
  desc = desc.replace(/^(cups?|tortillas|onion, chopped) \((about )?([\d/ ]+) (oz|package|cup)\)/,
    (_,unit,about='',n,u) => unit+' ('+about+scale(n+' '+u,factor).text+')')
  if (!combined && !/^(?:cups? \(|tortillas? \(|small onion, chopped \(about |\([^)]+\) |baked \d+-inch |cups? 2%|cups? 7-Up|box \(4 cups\))/.test(rest) && /\d/.test(rest)) return manual
  desc = desc.replace(/^(small onion, chopped \(about )([\d/ ]+) cup\)/,(_,s,n)=>s+scale(n+' cup',factor).text+')')
  desc = desc.replace('box (4 cups)', 'box (4 cups per box)')
  desc = desc.replace(noun,(_,before,word) => before + units.get(word)[Number(Number(b||a)>1 || (b||a).includes(' '))])
  return {text:label+amount+' '+desc, manual:false}
}
