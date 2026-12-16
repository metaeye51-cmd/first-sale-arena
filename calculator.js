'use strict'
const el=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
let en=params.has('lang')?params.get('lang')==='en':!navigator.language.startsWith('zh')
const t=(zh,english)=>en?english:zh
const money=value=>value.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2})
function estimate({tries,minutes,demo,hours,rate,other,fee,price}){
 const lost=tries*(minutes*rate/60+demo)
 const work=hours*rate+other
 const fees=price*fee/100
 const floor=Math.ceil((lost+work)*10000/(100-fee)-1e-8)/100
 const net=price-lost-work-fees
 return {net,lost,work,fees,floor,extra:net-rate*2}
}
function update(){
 document.documentElement.lang=en?'en':'zh-CN'
 el('lang').textContent=t('English','中文')
 const url=new URL('https://d349gmtlk3a606.cloudfront.net/')
 url.searchParams.set('lang',en?'en':'zh')
 url.searchParams.set('src',params.get('src')==='qa'?'qa':'cost')
 el('arena').href=url.href
 el('test').href=url.href+'#films'
 const valid=el('cost').checkValidity()
 el('copy').disabled=!valid
 const stats=estimate(Object.fromEntries([...document.querySelectorAll('input')].map(i=>[i.id,i.valueAsNumber])))
 for(const [key,n] of Object.entries(stats))el(key).textContent=valid?money(n):'—'
 el('sheet').classList.toggle('loss',valid&&stats.net<0)
 el('note').textContent=!valid?t('请检查空白项和数字范围。','Check missing values and ranges.'):stats.net<0?t('当前报价低于成本，试试减少无偿试做时间。','Below cost. Try shortening the unpaid preview.'):t('多试做一次会再花 ','Each additional pitch costs ')+money(stats.lost/el('tries').valueAsNumber)+'.'
 el('copy').textContent=t('复制我的测算','Copy estimate')
}
el('lang').onclick=()=>{en=!en;update()}
el('cost').oninput=update
el('cost').onreset=()=>setTimeout(update,0)
el('cost').onsubmit=e=>e.preventDefault()
el('copy').onclick=async()=>{
 const msg=t('我的 AI 接单测算（示例估算）','My AI project estimate')+'\n'+[...document.querySelectorAll('label')].map(l=>l.innerText+' '+l.querySelector('input').value).join('\n')+'\n'+el('sheet').innerText.split(el('copy').textContent)[0].trim()+'\nhttps://d349gmtlk3a606.cloudfront.net/calculator.html?lang='+(en?'en':'zh')+'&src=shared'
 try{await navigator.clipboard.writeText(msg);el('copy').textContent=t('已复制 ✓','Copied ✓')}catch{window.prompt(t('复制测算','Copy estimate'),msg)}
}
update()
