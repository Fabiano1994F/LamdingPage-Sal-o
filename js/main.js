const btnMobile = document.getElementById('btn-mobile');

function toggleMenu(event) {
  if (event.type === 'touchstart') event.preventDefault();
  const nav = document.getElementById('nav');
  nav.classList.toggle('active');
  const active = nav.classList.contains('active');
  event.currentTarget.setAttribute('aria-expanded', active);
  if (active) {
    event.currentTarget.setAttribute('aria-label', 'Fechar Menu');
  } else {
    event.currentTarget.setAttribute('aria-label', 'Abrir Menu');
  }
}

btnMobile.addEventListener('click', toggleMenu);
btnMobile.addEventListener('touchstart', toggleMenu);

// Fechar o menu ao clicar em qualquer link interna
const menuLinks = document.querySelectorAll('#menu a');

menuLinks.forEach(link => {
    link.addEventListener('click', () => {
        const nav = document.getElementById('nav');
        nav.classList.remove('active');
    });
});

// --- LÓGICA DO CARROSSEL ---

const track = document.querySelector('.carousel-track');
const cards = Array.from(document.querySelectorAll('.testimonial-card'));
const nextBtn = document.querySelector('.next-btn');
const prevBtn = document.querySelector('.prev-btn');
const indicators = document.querySelectorAll('.indicator');

let currentIndex = 0;

// Função para atualizar a posição do carrossel e os estados visuais
function updateCarousel(index) {
    // Move o track multiplicando o index atual por -100%
    track.style.transform = `translateX(-${index * 100}%)`;
    
    // Atualiza as bolinhas indicadoras
    indicators.forEach(indicator => indicator.classList.remove('active'));
    indicators[index].classList.add('active');
    
    currentIndex = index;
}

// Evento do botão "Próximo"
nextBtn.addEventListener('click', () => {
    let index = currentIndex + 1;
    if (index >= cards.length) index = 0; // Volta para o primeiro se chegar no fim
    updateCarousel(index);
});

// Evento do botão "Anterior"
prevBtn.addEventListener('click', () => {
    let index = currentIndex - 1;
    if (index < 0) index = cards.length - 1; // Vai para o último se retroceder do primeiro
    updateCarousel(index);
});

// Evento ao clicar direto nos indicadores (bolinhas)
indicators.forEach((indicator, index) => {
    indicator.addEventListener('click', () => {
        updateCarousel(index);
    });
});

// Opcional: Carrossel Automático (passa a cada 5 segundos)
setInterval(() => {
    let index = currentIndex + 1;
    if (index >= cards.length) index = 0;
    updateCarousel(index);
}, 5000);

// --- LÓGICA DO FORMULÁRIO DE AGENDAMENTO (ATUALIZADO COM HORÁRIO) ---

const appointmentForm = document.getElementById('appointment-form');
const phoneInput = document.getElementById('phone');
const dateInput = document.getElementById('date');
const timeInput = document.getElementById('time'); // Novo campo adicionado

// 1. Configura a data mínima para o input "date" (não permite datas passadas)
const hoje = new Date().toISOString().split('T')[0];
dateInput.setAttribute('min', hoje);

// 2. Máscara de Telefone (Formato: (11) 99999-9999)
phoneInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, ''); 
    if (value.length > 11) value = value.slice(0, 11); 
    
    if (value.length > 7) {
        value = value.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
    } else if (value.length > 2) {
        value = value.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
    } else if (value.length > 0) {
        value = value.replace(/^(\d*)/, '($1');
    }
    e.target.value = value;
});

// 3. Validação e Envio para WhatsApp
appointmentForm.addEventListener('submit', (e) => {
    e.preventDefault(); 

    // Coleta os valores (incluindo o novo campo de horário)
    const name = document.getElementById('name').value.trim();
    const phone = phoneInput.value.trim();
    const service = document.getElementById('service').value;
    const date = dateInput.value;
    const time = timeInput.value; // Coleta o valor do input time
    const message = document.getElementById('message').value.trim();

    let isValid = true;

    // Array de validação atualizado com o campo 'time'
    const inputs = [
        { id: 'name', value: name },
        { id: 'phone', value: phone },
        { id: 'service', value: service },
        { id: 'date', value: date },
        { id: 'time', value: time } // Incluído na validação obrigatória
    ];

    inputs.forEach(input => {
        const element = document.getElementById(input.id);
        const parent = element.parentElement;
        
        if (!input.value || (input.id === 'phone' && input.value.length < 14)) {
            parent.classList.add('error');
            isValid = false;
        } else {
            parent.classList.remove('error');
        }
    });

    if (isValid) {
        // Formatação da data para o padrão brasileiro (DD/MM/AAAA)
        const dateBR = date.split('-').reverse().join('/');

        // Criando a mensagem estruturada para o WhatsApp
        const text = `Olá, gostaria de solicitar um agendamento!%0A%0A` +
                     `*Nome:* ${name}%0A` +
                     `*WhatsApp:* ${phone}%0A` +
                     `*Serviço:* ${service}%0A` +
                     `*Data:* ${dateBR}%0A` +
                     `*Horário:* ${time}h%0A` + // Nova linha na mensagem do Whats
                     `*Observações:* ${message || 'Nenhuma'}`;

        // Substitua pelo seu número (DDI + DDD + Número)
        const myNumber = '5511999999999'; 
        const whatsappUrl = `https://api.whatsapp.com/send?phone=${myNumber}&text=${text}`;

        // Abre a API do WhatsApp em uma nova aba
        window.open(whatsappUrl, '_blank');
    }
});