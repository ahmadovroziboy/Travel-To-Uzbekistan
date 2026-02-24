// Firebase kutubxonalarini to'g'ridan-to'g'ri chaqiramiz
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, increment } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// --- SHU YERGA O'ZINGNING FIREBASE CONFIG MA'LUMOTLARINGNI TASHLA ---
const firebaseConfig = {
  apiKey: "AIzaSyAS2b3eonCfiO3BzM8xmxtNplr86f35vQY",
  authDomain: "portfoliosliderahmadov.firebaseapp.com",
  projectId: "portfoliosliderahmadov",
  storageBucket: "portfoliosliderahmadov.firebasestorage.app",
  messagingSenderId: "755207435169",
  appId: "1:755207435169:web:86e2d83b70c7f4767111e0",
  measurementId: "G-HP09ZLRLY8"
};

// Firebase ni ishga tushirish
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Slayder elementlari
let next = document.querySelector('.next');
let prev = document.querySelector('.prev');
let container = document.querySelector('.container');

// Boshlang'ich raqamlarni olish yoki yaratish (Social Proof - 50-100 views, 10-15 likes)
async function initStats() {
    let userLikes = JSON.parse(localStorage.getItem('userLikes')) || [];
    
    let items = document.querySelectorAll('.item');
    for (let item of items) {
        let id = item.getAttribute('data-id');
        let docRef = doc(db, "sliderStats", id);
        let docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            // Agar bazada bo'lsa, o'sha ma'lumotni yozish
            let data = docSnap.data();
            item.querySelector('.view-count').innerText = data.views;
            item.querySelector('.like-count').innerText = data.likes;
        } else {
            // Agar bazada hali bo'lmasa, tasodifiy raqamlar bilan yangi yaratish
            let randomViews = Math.floor(Math.random() * 51) + 50; // 50-100
            let randomLikes = Math.floor(Math.random() * 6) + 10;  // 10-15
            
            await setDoc(docRef, { views: randomViews, likes: randomLikes });
            
            item.querySelector('.view-count').innerText = randomViews;
            item.querySelector('.like-count').innerText = randomLikes;
        }

        // Agar foydalanuvchi layk bosgan bo'lsa qizartirib qo'yish
        if (userLikes.includes(id)) {
            item.querySelector('.like-btn').classList.add('liked');
        }
    }
}

// View qo'shish logikasi
async function recordView() {
    let activeItem = document.querySelector('.item:nth-child(2)');
    let id = activeItem.getAttribute('data-id');
    let docRef = doc(db, "sliderStats", id);
    
    try {
        await updateDoc(docRef, { views: increment(1) });
        // Ekranda ham silliq ko'payishini ta'minlash
        let viewSpan = activeItem.querySelector('.view-count');
        viewSpan.innerText = parseInt(viewSpan.innerText) + 1;
    } catch (error) {
        console.error("View oshirishda xato:", error);
    }
}

// Boshlang'ich funksiyalarni ishga tushirish
initStats();
setTimeout(recordView, 1000); // 1 soniyadan keyin asosiy rasmni view qiladi

// Navigatsiya bosilganda
next.addEventListener('click', function(){
    container.classList.remove('show-detail');
    let items = document.querySelectorAll('.item');
    document.querySelector('.slide').appendChild(items[0]);
    recordView();
});

prev.addEventListener('click', function(){
    container.classList.remove('show-detail');
    let items = document.querySelectorAll('.item');
    document.querySelector('.slide').prepend(items[items.length - 1]);
    recordView();
});

// See More va Like bosilganda
container.addEventListener('click', async function(e) {
    if(e.target.classList.contains('see-more-btn')) {
        let activeSlide = document.querySelector('.item:nth-child(2)');
        if(activeSlide.contains(e.target)) {
            container.classList.toggle('show-detail');
            e.target.innerText = container.classList.contains('show-detail') ? 'Close' : 'See More';
        }
    }
    
    // LIKE funksiyasi
    let likeBtn = e.target.closest('.like-btn');
    if (likeBtn) {
        let item = likeBtn.closest('.item');
        let id = item.getAttribute('data-id');
        let docRef = doc(db, "sliderStats", id);
        let userLikes = JSON.parse(localStorage.getItem('userLikes')) || [];
        let likeSpan = likeBtn.querySelector('.like-count');
        let currentLikes = parseInt(likeSpan.innerText);
        
        if (!userLikes.includes(id)) {
            // Layk bosildi
            userLikes.push(id);
            likeBtn.classList.add('liked');
            likeSpan.innerText = currentLikes + 1;
            await updateDoc(docRef, { likes: increment(1) });
        } else {
            // Layk olib tashlandi
            userLikes = userLikes.filter(likeId => likeId !== id);
            likeBtn.classList.remove('liked');
            likeSpan.innerText = currentLikes - 1;
            await updateDoc(docRef, { likes: increment(-1) });
        }
        
        localStorage.setItem('userLikes', JSON.stringify(userLikes));
    }
});

// Offcanvas qismi
window.toggleOffcanvas = function() {
    document.body.classList.toggle('offcanvas-active');
};