
import { GoogleGenerativeAI } from "https://esm.run/@google/generative-ai";

const genAI = new GoogleGenerativeAI("AIzaSyDrxtzf6s5V3XsGW49Kt-Z5iROjGvrIqOg");

const model = genAI.getGenerativeModel({ model: "gemini-pro" });

let role = localStorage.getItem("role");

const mandiPrice={
"தக்காளி":30,
"வெங்காயம்":28,
"உருளைக்கிழங்கு":25,
"காரட்":40,
"கத்தரிக்காய்":35,
"முட்டைகோஸ்":20
}

let map;

window.onload=()=>{

if(role){
loadRole()
}

detectLocation()

loadMarketplace()

initMap()

}

function setRole(r){

localStorage.setItem("role",r)
role=r
loadRole()

}

function loadRole(){

document.getElementById("roleSelect").classList.add("hidden")

if(role==="seller"){

document.getElementById("sellerDashboard").classList.remove("hidden")

}else{

document.getElementById("buyerMarketplace").classList.remove("hidden")

}

}

document.getElementById("switchUser").onclick=()=>{

localStorage.removeItem("role")
location.reload()

}

function detectLocation(){

if(navigator.geolocation){

navigator.geolocation.getCurrentPosition(pos=>{

console.log("Location:",pos.coords.latitude,pos.coords.longitude)

})

}

}

async function startCamera(){

const stream=await navigator.mediaDevices.getUserMedia({video:true})

document.getElementById("camera").srcObject=stream

}

async function captureImage(){

const video=document.getElementById("camera")
const canvas=document.getElementById("canvas")

canvas.width=video.videoWidth
canvas.height=video.videoHeight

const ctx=canvas.getContext("2d")
ctx.drawImage(video,0,0)

predictImage(canvas)

}

async function predictImage(canvas){

const modelTF=await mobilenet.load()

const predictions=await modelTF.classify(canvas)

let label=predictions[0].className

document.getElementById("prediction").innerText="AI கண்டறிந்தது: "+label

document.getElementById("cropName").value=label

}

async function startVoiceAssistant(){

speak("வணக்கம்! என்ன காய்கறி விற்க விரும்புகிறீர்கள்?")

const recognition=new webkitSpeechRecognition()

recognition.lang="ta-IN"

recognition.onresult=async function(event){

let speech=event.results[0][0].transcript

document.getElementById("aiStatus").innerText="நீங்கள் சொன்னது: "+speech

const prompt=`

You are helping a Tamil farmer list vegetables.

Extract:

Crop
Quantity
Price

Sentence:
${speech}

Return format:
Crop:
Quantity:
Price:

`

const result=await model.generateContent(prompt)

const response=await result.response
const text=response.text()

processAIResponse(text)

speak(text)

}

recognition.start()

}

function processAIResponse(text){

if(text.includes("Crop:")){
let crop=text.split("Crop:")[1].split("\n")[0].trim()
document.getElementById("cropName").value=crop
}

if(text.includes("Quantity:")){
let q=text.split("Quantity:")[1].split("\n")[0].trim()
document.getElementById("quantity").value=q
}

if(text.includes("Price:")){
let p=text.split("Price:")[1].split("\n")[0].trim()
document.getElementById("price").value=p
}

}

function speak(text){

const speech=new SpeechSynthesisUtterance(text)
speech.lang="ta-IN"
speech.rate=0.9
speechSynthesis.speak(speech)

}

function publishCrop(){

let name=document.getElementById("sellerName").value
let phone=document.getElementById("phone").value
let crop=document.getElementById("cropName").value
let qty=document.getElementById("quantity").value
let price=document.getElementById("price").value

let data=JSON.parse(localStorage.getItem("crops")||"[]")

data.push({name,phone,crop,qty,price})

localStorage.setItem("crops",JSON.stringify(data))

comparePrice(crop,price)

loadMarketplace()

alert("வெற்றிகரமாக வெளியிடப்பட்டது")

}

function comparePrice(crop,price){

let mandi=mandiPrice[crop]

if(!mandi)return

let msg=""

if(price<mandi){
msg="நல்ல விலை 👍"
}
else if(price==mandi){
msg="சந்தை விலைக்கு சமம்"
}
else{
msg="சந்தை விலையை விட அதிகம்"
}

document.getElementById("priceCompare").innerText=
"சந்தை விலை ₹"+mandi+" | உங்கள் விலை ₹"+price+" → "+msg

}

function loadMarketplace(){

let container=document.getElementById("marketplace")

if(!container)return

container.innerHTML=""

let data=JSON.parse(localStorage.getItem("crops")||"[]")

data.forEach(c=>{

let card=document.createElement("div")
card.className="cropCard"

card.innerHTML=`
<h3>${c.crop}</h3>
<p>👨‍🌾 ${c.name}</p>
<p>⚖ ${c.qty} kg</p>
<p>₹ ${c.price}</p>
<a href="tel:${c.phone}">📞 அழைக்க</a>
`

container.appendChild(card)

})

}

function initMap(){

map=L.map('map').setView([13.0827,80.2707],11)

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
maxZoom:19
}).addTo(map)

}
