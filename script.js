import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    query,
    orderBy,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAeE6-fHPsaVHdqfpELyrBJSwLahDxaNGg",
  authDomain: "album-copa-bf95e.firebaseapp.com",
  projectId: "album-copa-bf95e",
  storageBucket: "album-copa-bf95e.firebasestorage.app",
  messagingSenderId: "139220179039",
  appId: "1:139220179039:web:5c1d3587eb0176b8ffa3ea"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

const authScreen = document.getElementById("auth-screen");
const dashboardScreen = document.getElementById("dashboard-screen");
const figurinhaGrid = document.getElementById("figurinha-grid");

const inputEmail = document.getElementById("auth-email");
const inputSenha = document.getElementById("auth-senha");

const inputNome = document.getElementById("jogador-nome");
const inputTime = document.getElementById("jogador-time");
const inputPais = document.getElementById("jogador-pais");
const inputCamisa = document.getElementById("jogador-camisa");
const inputPosicao = document.getElementById("jogador-posicao");
const inputImagem = document.getElementById("jogador-imagem");

const inputPesquisa = document.getElementById("pesquisa-jogador");

let todasFigurinhas = [];

onAuthStateChanged(auth, (user) => {

    if (user) {

        authScreen.classList.add("hidden");
        dashboardScreen.classList.remove("hidden");

        const nomeUsuario =
            document.getElementById("user-display-name");

        if (nomeUsuario) {
            nomeUsuario.textContent =
                user.displayName || user.email;
        }

        carregarFigurinhas();

    } else {

        authScreen.classList.remove("hidden");
        dashboardScreen.classList.add("hidden");

        figurinhaGrid.innerHTML = "";
        todasFigurinhas = [];
    }
});

document.getElementById("btn-cadastro")
.addEventListener("click", async () => {

    const email = inputEmail.value.trim();
    const senha = inputSenha.value.trim();

    if (!email || !senha) {
        alert("Preencha email e senha.");
        return;
    }

    try {

        await createUserWithEmailAndPassword(
            auth,
            email,
            senha
        );

        alert("Conta criada com sucesso!");

    } catch (erro) {

        alert(erro.message);

    }
});

document.getElementById("btn-login")
.addEventListener("click", async () => {

    const email = inputEmail.value.trim();
    const senha = inputSenha.value.trim();

    if (!email || !senha) {
        alert("Preencha email e senha.");
        return;
    }

    try {

        await signInWithEmailAndPassword(
            auth,
            email,
            senha
        );

    } catch (erro) {

        alert("Erro no login: " + erro.message);

    }
});

document.getElementById("btn-google")
.addEventListener("click", async () => {

    try {

        await signInWithPopup(auth, provider);

    } catch (erro) {

        alert("Erro Google: " + erro.message);

    }
});

document.getElementById("btn-logout")
.addEventListener("click", async () => {

    await signOut(auth);

});

document.getElementById("btn-cadastrar")
.addEventListener("click", async () => {

    const nome = inputNome.value.trim();
    const time = inputTime.value.trim();
    const pais = inputPais.value.trim();
    const camisa = inputCamisa.value.trim();
    const posicao = inputPosicao.value;
    const imagem = inputImagem.value.trim();

    if (!nome || !time || !pais || !camisa) {

        alert("Preencha todos os campos obrigatórios.");
        return;

    }

    try {

        await addDoc(collection(db, "figurinhas"), {

            nome,
            time,
            pais,
            camisa,
            posicao,
            imagem: imagem || "https://via.placeholder.com/400x500?text=Jogador"

        });

        inputNome.value = "";
        inputTime.value = "";
        inputPais.value = "";
        inputCamisa.value = "";
        inputPosicao.value = "";
        inputImagem.value = "";

        alert("Figurinha cadastrada com sucesso!");

    } catch (erro) {

        console.error(erro);

        alert(
            "Erro ao cadastrar:\n\n" +
            erro.code +
            "\n\n" +
            erro.message
        );
    }
});

function carregarFigurinhas() {

    const q = query(
        collection(db, "figurinhas"),
        orderBy("nome", "asc")
    );

    onSnapshot(q, (snapshot) => {

        todasFigurinhas = [];

        snapshot.forEach((doc) => {

            todasFigurinhas.push({
                id: doc.id,
                ...doc.data()
            });

        });

        renderizarFigurinhas(todasFigurinhas);

    });
}

function renderizarFigurinhas(lista) {

    figurinhaGrid.innerHTML = "";

    if (!lista.length) {

        figurinhaGrid.innerHTML =
            "<p>Nenhuma figurinha cadastrada.</p>";

        return;
    }

    lista.forEach((jogador) => {

        const card = document.createElement("div");

        card.className = "figurinha-card";

        card.innerHTML = `
            <img src="${jogador.imagem}" alt="${jogador.nome}">
            <div class="figurinha-info">
                <h3>${jogador.nome}</h3>
                <p><strong>Time:</strong> ${jogador.time}</p>
                <p><strong>País:</strong> ${jogador.pais}</p>
                <p><strong>Camisa:</strong> #${jogador.camisa}</p>
                <p><strong>Posição:</strong> ${jogador.posicao}</p>
            </div>
        `;

        figurinhaGrid.appendChild(card);
    });
}

function aplicarFiltro() {

    const termo =
        inputPesquisa.value
        .toLowerCase()
        .trim();

    if (!termo) {

        renderizarFigurinhas(todasFigurinhas);
        return;

    }

    const resultado = todasFigurinhas.filter(
        (jogador) =>
            jogador.nome.toLowerCase().includes(termo) ||
            jogador.time.toLowerCase().includes(termo) ||
            jogador.pais.toLowerCase().includes(termo) ||
            jogador.posicao.toLowerCase().includes(termo) ||
            jogador.camisa.toString().includes(termo)
    );

    renderizarFigurinhas(resultado);
}

if (inputPesquisa) {
    inputPesquisa.addEventListener(
        "input",
        aplicarFiltro
    );
}