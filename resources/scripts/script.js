console.log('Loaded script.js');
let currentSong = new Audio();
let currentFolder = "music/superSentaiOpenings";

function timeFormatter(time){
    if(isNaN(time)){
        return "Invalid Time";
    }
    let minutes = Math.floor(time/60);
    let formattedMinutes = String(minutes).padStart(2, '0');
    let seconds = Math.floor(time%60);
    let formattedSeconds = String(seconds).padStart(2, '0');
    
    return `${formattedMinutes}:${formattedSeconds}`;
}

async function getAllSongs(albums) {
    let allSongs = [];


}

async function getSongs(folder) {
    let currFolder = folder  || "music/superSentaiOpenings";
    let a = await fetch(`http://127.0.0.1:3000/resources/${currFolder}/`);
    let data = await a.text();
    // console.log(data);

    let songs = [];
    let div = document.createElement("div");
    div.innerHTML = data;
    let tds = div.getElementsByTagName('a');
    for(let i = 0; i<tds.length; i++){
        const element = tds[i];
        if(element.href.endsWith('.mp3')){
            songs.push(element.href.split(`/${currFolder}/`)[1]);
        }
    }

    let songUl = document.querySelector(".song-List")
                        .getElementsByTagName("ul")[0];

    songUl.innerHTML = ""; 

    for(const song of songs){
        let songCard = `<li>
               <div class="song">
                <div id="album-art" class="album-art">
                  <img src="resources/svg/music.svg" alt="">
                </div>
                <div class="song-info">
                  <h3>${song.replaceAll("%20", " ")} </h3>
                  <p></p>
                </div>
              </div>
              </li>`
        songUl.innerHTML = songUl.innerHTML + songCard;
        /*${song.replaceAll("%20", " ")} */
    }

    Array.from(document
        .querySelector(".song-List")
        .getElementsByTagName("li")
    ).forEach((e) => {
        e.addEventListener('click', element=>{
            console.log(e.querySelector(".song-info").firstElementChild.innerHTML);
            playMusic(e.querySelector(".song-info").firstElementChild.innerHTML)
        })
        // console.log(e);
    })

    return songs;    
}

async function getAlbums() {
    let a = await fetch(`http://127.0.0.1:3000/resources/music/`);
    let data = await a.text();
    console.log(data);
    let div = document.createElement("div");
    div.innerHTML = data;
    let albums = [];
    let tds = div.getElementsByTagName('a');
    for(let i = 0; i<tds.length; i++){
        const element = tds[i];
        console.log(element.href);
        if(element.href.includes("/music")){
            let albumName = element.href.split('/').slice(-2)[0]
            albums.push(albumName);

            let b = await fetch(`http://127.0.0.1:3000/resources/music/${albumName}/info.json`);
            let data2 = await b.json();
            console.log(data2.cover);
            let albumCard = `<div  data-folder="${albumName}" class="content-card">
                <img id="album" src="${data2.cover}" alt="">
                <div class="play" data-folder="atif">
                    <svg width="50" height="50" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="25" cy="25" r="24" fill="rgb(66, 215, 61)"/>
                        <polygon points="18,15 35,25 18,35" fill="black"/>
                      </svg>
                </div>
                <h3>${data2.title}</h3>
                <p>${data2.description}</p>
            </div>`
            let cardContainer = document.querySelector("#albumContainer")
            cardContainer.innerHTML = cardContainer.innerHTML + albumCard;
            let cards = document.querySelectorAll(".content-card");
            cards.forEach((card) => {
                card.style.height = "250px";
                // Adjust height to fit the new design
            })
                        
            // console.log(albumName);
        }
    }  
}

const listHeight = document.querySelector("main").clientHeight;
// console.log(listHeight);
document.querySelector(".song-List").style.height = listHeight * 0.8 + "px";


const playMusic = (song) => {
    // console.log(song);
    currentSong.src = `/resources/${currentFolder}/` + song
    console.log(currentSong); 
    currentSong.play()
    playButton.src = "resources/svg/pause.svg"
    document.querySelector(".songName").innerHTML = song.replaceAll("%20", " ")
    currentSong.addEventListener('loadeddata', function() {
        // console.log(currentSong.duration, currentSong.currentTime, currentSong.currentSrc);
        document.querySelector(".totalTime").innerHTML = timeFormatter(currentSong.duration)
        const timer1 = setInterval(() => {
            document.querySelector(".elapsedTime").innerHTML = timeFormatter(currentSong.currentTime);
        }, 1000)
        let timer2 = setInterval(() => {
            let progress = currentSong.currentTime/currentSong.duration*100;    
            document.querySelector(".circle").style.left = progress + "%";
            // document.querySelector(".seekbarProgress").style.width = progress + "%";
        }, 100)
        setTimeout(() => {
            clearInterval(timer1, timer2);
        }, currentSong.duration*1000)
    })
}

let slider = document.querySelector('.slider input');
let progressBar = document.querySelector('.slider progress');
let sliderValue = document.querySelector('.sliderValue');
console.log(slider.value);
slider.oninput = function() {
    progressBar.value = slider.value;
    sliderValue.textContent = slider.value;
};

let currentVolume = 0.5;

(async function main() {
    let songs = await getSongs("music/superSentaiOpenings");
    await getAlbums();
    // console.log(songs);

    playButton.addEventListener("click", ()=>{
        if(currentSong.paused){
            currentSong.play();
            playButton.src = "resources/svg/pause.svg"
        } else {
            currentSong.pause();
            playButton.src = "resources/svg/play.svg"
        }
    })
    
    playButton.addEventListener("click", ()=>{
        console.log('Play button clicked');
        if(currentSong.paused){
            currentSong.play();
            playButton.src = "resources/svg/pause.svg"
        } else {
            currentSong.pause();
            playButton.src = "resources/svg/play.svg"
        }
    })

    nextButton.addEventListener("click", ()=>{
        let currentSongIndex = songs.indexOf(currentSong.src.split("/music/")[1]);
        let nextIndex = currentSongIndex+1 % songs.length;
        if(nextIndex >= songs.length){
            nextIndex = 0;
        }
        playMusic(songs[nextIndex]);
    })
    
    currentSong.addEventListener("timeupdate", ()=>{
        // console.log(currentSong.currentTime, currentSong.duration); 
    })

    seekbar.addEventListener("click", (e)=>{
        // console.log("Seekbar clicked", e.target.getBoundingClientRect().width, e.offsetX);
        const progress = e.offsetX / e.target.getBoundingClientRect().width;
        currentSong.currentTime = currentSong.duration * progress;
    })
        
    let windowWidth = window.matchMedia("(max-width: 1200px)");
    setInterval(() => {
        // console.log('Checking window width');
        windowWidth = window.matchMedia("(max-width: 1200px)");
    }, 1000);

    const volumeSlider = document.querySelector('.slider input');

    songVolume.addEventListener("click", ()=>{
        if(currentSong.volume==0){
            currentSong.volume = currentVolume;
            progressBar.value = currentVolume * 100;
            slider.value = 100;
            songVolume.src = "resources/svg/VolumeUp.svg";
            document.querySelector('.slider input').value = currentVolume * 100;            
        } else {
            songVolume.src = "resources/svg/muteVolume.svg";
            progressBar.value = 0;
            currentSong.volume = 0;
            slider.value = 0;
            document.querySelector('.slider input').value = 0;
        }
    })

    volumeSlider.addEventListener('input', (e) => {
        const volume = e.target.value / 100;
        console.log('Volume set to:', volume);
        currentSong.volume = volume;
        if(volume!=0) 
            currentVolume = volume; 
    });

    if(windowWidth.matches){
        // console.log('Mobile view detected');
        document.getElementById('repeatButton').remove();
        document.getElementById('shuffleButton').remove();
        document.getElementById('nextButton').remove();
        document.getElementById('previousButton').remove();
        hamburger.addEventListener("click", (e)=>{
            // console.log(e);
            const menu = document.querySelector(".menu-container");
            const menuWidth = parseInt(window.getComputedStyle(menu).left);
            // console.log(menuWidth);  
            if(menuWidth < 0){
                document.querySelector(".menu-container").style.left = "0%";
                setTimeout(() => {
                    hamburgerLogo.src = "resources/svg/close.svg"
                }, 500)
            } else if(menuWidth == 0){
                document.querySelector(".menu-container").style.left = "-110%";
                hamburgerLogo.src = "resources/svg/hamburger.svg"
            }
        })
    }

    previousButton.addEventListener("click", (e)=>{
        let currentSongIndex = songs.indexOf(currentSong.src.split("/music/")[1]);
        let previousIndex = currentSongIndex-1 % songs.length;
        if(previousIndex < 0){
            previousIndex = songs.length - 1;
        }
        playMusic(songs[previousIndex]);
    })

    Array.from(document.getElementsByClassName("content-card")).forEach((e)=>{
        // console.log(e);
        e.addEventListener("click", async item => {
            currentFolder = `music/${item.currentTarget.dataset.folder}`;
            // console.log(currentFolder);
            songs = await getSongs(`music/${item.currentTarget.dataset.folder}`);
            playMusic(songs[0]);
        })
        // e.addEventListener("click", async function () {
        //     const folder = this.dataset.folder;
        //     console.log(`music/${folder}`);
        //     songs = await getSongs(`music/${folder}`);

        // })
    })

    setTimeout(() => {
        const img = document.querySelector('div[data-folder="LCS"] img');
    if (img) img.style.objectPosition = "top center";
    }, 1);
})() 
 