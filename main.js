document.addEventListener('DOMContentLoaded', () => {
    /* ---------------------------------------------------- */
    /* 1. Theme Toggle (Dark/Light Mode)                    */
    /* ---------------------------------------------------- */
    const themeToggleBtn = document.getElementById('theme-toggle');
    const sunIcon = document.querySelector('.sun-icon');
    const moonIcon = document.querySelector('.moon-icon');

    // On mobile (same breakpoint as the compact navbar in style.css) there is
    // no theme toggle in the menu: the theme always follows the system,
    // even if a manual choice was saved before. On desktop the saved manual
    // choice keeps winning, as before.
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    const mobileViewport = window.matchMedia('(max-width: 640px)');

    // Function to apply theme
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        if (theme === 'dark') {
            sunIcon.style.display = 'none';
            moonIcon.style.display = 'block';
        } else {
            sunIcon.style.display = 'block';
            moonIcon.style.display = 'none';
        }
    }

    function resolveTheme() {
        if (mobileViewport.matches) {
            return systemPrefersDark.matches ? 'dark' : 'light';
        }
        return localStorage.getItem('theme')
            || (systemPrefersDark.matches ? 'dark' : 'light');
    }

    // Initial load
    applyTheme(resolveTheme());

    // Listen to system changes dynamically. On mobile the system always
    // wins; on desktop only while there is no manual choice saved.
    systemPrefersDark.addEventListener('change', (e) => {
        if (mobileViewport.matches || !localStorage.getItem('theme')) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    });

    // Crossing the mobile breakpoint re-resolves: entering mobile follows
    // the system, returning to desktop restores the saved manual choice.
    mobileViewport.addEventListener('change', () => {
        applyTheme(resolveTheme());
    });

    // Toggle theme on click (desktop only; the button is hidden on mobile)
    themeToggleBtn.addEventListener('click', () => {
        if (mobileViewport.matches) return;
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';

        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    });

    /* ---------------------------------------------------- */
    /* 2. Navbar Scroll Effect                              */
    /* ---------------------------------------------------- */
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    /* ---------------------------------------------------- */
    /* 3. Fade-In Animation on Scroll                       */
    /* ---------------------------------------------------- */
    const fadeElements = document.querySelectorAll('.fade-in');

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Stop observing once faded in
                // fadeObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15, // Trigger when 15% of the element is visible
        rootMargin: '0px 0px -50px 0px' // Slightly before it fully enters viewport
    });

    fadeElements.forEach(element => {
        fadeObserver.observe(element);
    });

    // Trigger visible immediately for elements already in viewport (e.g. Hero)
    setTimeout(() => {
        fadeElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom >= 0) {
                element.classList.add('visible');
            }
        });
    }, 100);

    /* ---------------------------------------------------- */
    /* 4. Sticky Scroll for Projetos                        */
    /* ---------------------------------------------------- */
    function updateStickyCards() {
        const headerOffset = 100; // Espaço do navbar
        const cards = document.querySelectorAll('.projeto');

        cards.forEach(card => {
            const cardHeight = card.offsetHeight;
            const windowHeight = window.innerHeight;

            if (cardHeight > windowHeight - headerOffset) {
                // Cartão maior que a tela: gruda apenas quando o final do cartão atingir o final da tela
                const topOffset = windowHeight - cardHeight;
                card.style.top = `${topOffset}px`;
            } else {
                // Cartão menor ou igual à tela: gruda logo abaixo do navbar
                card.style.top = `${headerOffset}px`;
            }
        });
    }

    // Atualiza nos eventos de resize e load da página
    window.addEventListener('resize', updateStickyCards);
    window.addEventListener('load', () => {
        updateStickyCards();
        setTimeout(updateStickyCards, 500); // Garante o cálculo após carregar imagens
    });
    // Executa imediatamente no DOM load
    updateStickyCards();

    /* ---------------------------------------------------- */
    /* 5. Sticky Scroll Blur Effect                         */
    /* ---------------------------------------------------- */
    let isTicking = false;

    function updateStickyBlur() {
        const cards = document.querySelectorAll('.projeto');
        const headerOffset = 100;
        const windowHeight = window.innerHeight;
        // Detecta se é mobile para desativar o filtro de Blur pesado que causa engasgos
        const isMobile = window.innerWidth <= 768;

        for (let i = 0; i < cards.length; i++) {
            const currentCard = cards[i];

            // Se for o último cartão, ele nunca é borrado por outro
            if (i === cards.length - 1) {
                currentCard.style.filter = 'blur(0px)';
                currentCard.style.transform = 'scale3d(1, 1, 1) translateZ(0)';
                currentCard.style.opacity = '1';
                continue;
            }

            const nextCard = cards[i + 1];
            const nextTop = nextCard.getBoundingClientRect().top;

            // O próximo cartão começa a aparecer a partir do fundo da tela
            // E cobre totalmente "em cima" quando nextTop <= headerOffset
            if (nextTop <= windowHeight && nextTop >= headerOffset) {
                const progress = 1 - ((nextTop - headerOffset) / (windowHeight - headerOffset));

                // Aplicar os efeitos proporcionais
                const blurValue = progress * 8; // Restaurado Blur em todas as telas
                currentCard.style.filter = `blur(${blurValue}px)`;
                currentCard.style.transform = `scale3d(${1 - (progress * 0.05)}, ${1 - (progress * 0.05)}, 1) translateZ(0)`; // Escala reduz até 0.95
                currentCard.style.opacity = '1'; // Sem transparência!
            } else if (nextTop < headerOffset) {
                // Totalmente coberto pelo próximo cartão
                const blurValue = 8;
                currentCard.style.filter = `blur(${blurValue}px)`;
                currentCard.style.transform = `scale3d(0.95, 0.95, 1) translateZ(0)`;
                currentCard.style.opacity = `1`;
            } else {
                // Próximo cartão ainda não chegou
                currentCard.style.filter = `blur(0px)`;
                currentCard.style.transform = `scale3d(1, 1, 1) translateZ(0)`;
                currentCard.style.opacity = `1`;
            }
        }
        isTicking = false;
    }

    // Ouvinte para atualizar os efeitos em tempo real durante o scroll com otimização GPU
    window.addEventListener('scroll', () => {
        if (!isTicking) {
            window.requestAnimationFrame(updateStickyBlur);
            isTicking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', () => {
        if (!isTicking) {
            window.requestAnimationFrame(updateStickyBlur);
            isTicking = true;
        }
    });

    updateStickyBlur(); // Call once initially
    /* ---------------------------------------------------- */
    /* 6. Showcase Interativo (Projeto 2)                   */
    /* ---------------------------------------------------- */
    const tabBtns = document.querySelectorAll('.tab-btn[data-campaign]');
    const deviceBtns = document.querySelectorAll('.device-btn');
    const browserWindow = document.getElementById('browserWindow');
    const mockupUrl = document.getElementById('mockupUrl');
    const mockupImgs = document.querySelectorAll('.mockup-img');

    // Estado Atual
    let currentCampaign = 'natal'; // natal | pascoa
    let currentDevice = 'desktop'; // desktop | mobile

    const urls = {
        'natal': 'br.cvglobal.co/colecao-natal',
        'pascoa': 'br.cvglobal.co/da-cruz-a-luz'
    };

    function updateShowcase() {
        // Atualizar URL Fictícia
        mockupUrl.textContent = urls[currentCampaign];

        // Atualizar Dimensões do Browser (Animado via CSS transiton width)
        if (currentDevice === 'mobile') {
            browserWindow.className = `browser-mockup mobile-mode`;
        } else {
            browserWindow.className = `browser-mockup desktop-mode`;
        }

        // Esconder todas imagens
        mockupImgs.forEach(img => img.classList.remove('active'));

        // Mostrar apenas a imagem correta cruzando a Tab + Viewport
        const targetId = `img-${currentCampaign}-${currentDevice}`;
        const targetImg = document.getElementById(targetId);
        if (targetImg) {
            targetImg.classList.add('active');

            // Forçar o scroll ir pro topo sempre que mudar a imagem ou o device
            const viewport = document.querySelector('.browser-viewport');
            if (viewport) viewport.scrollTop = 0;
        }
    }

    // Ouvintes de Clique: Abas de Campanhas
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCampaign = btn.dataset.campaign;
            updateShowcase();
        });
    });

    // Ouvintes de Clique: Devices (Desktop/Mobile)
    deviceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            deviceBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentDevice = btn.dataset.device;
            updateShowcase();
        });
    });

    // Inicialização
    if (tabBtns.length > 0) {
        // Checar se é mobile no load para definir o device padrão
        if (window.innerWidth <= 768) {
            currentDevice = 'mobile';
            deviceBtns.forEach(btn => {
                if (btn.dataset.device === 'mobile') {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
        }
        updateShowcase();
    }

    /* ---------------------------------------------------- */
    /* 7. Section Navigation Cues (Bottom 15%)              */
    /* ---------------------------------------------------- */
    // Juntar o Hero e as seções de projetos em uma NodeList ou Array
    const navSections = [document.getElementById('hero'), ...document.querySelectorAll('.projeto')];
    const sectionIds = navSections.map(s => s.id);

    // Create the custom cursor element
    const customCursor = document.createElement('div');
    customCursor.classList.add('custom-nav-cursor', 'down'); // Start facing down by default
    customCursor.innerHTML = `<svg viewBox="0 0 36 36"><path></path></svg>`;
    document.body.appendChild(customCursor);

    let isHoveringNavArea = false;

    // Move the custom cursor with the mouse
    document.addEventListener('mousemove', (e) => {
        if (isHoveringNavArea) {
            customCursor.style.left = `${e.clientX}px`;
            customCursor.style.top = `${e.clientY}px`;
        }
    });

    navSections.forEach((section, index) => {
        if (!section) return; // Segurança

        section.addEventListener('mousemove', (e) => {
            // Ignorar elementos clicáveis (botões, abas, links, etc.)
            const isClickable = e.target.closest('a, button, iframe, .tab-btn, .device-btn, .theme-toggle');
            if (isClickable) {
                isHoveringNavArea = false;
                customCursor.classList.remove('active');
                document.body.classList.remove('hide-native-cursor');
                section.dataset.navHover = '';
                return;
            }

            const rect = section.getBoundingClientRect();
            // A posição real do mouse dentro do bloco visível
            const y = e.clientY - rect.top;
            const height = rect.height;

            const isBottomMargin = y > height * 0.85;

            let navHover = '';

            // Next section se não for a última e se o mouse estiver embaixo
            if (isBottomMargin && index < navSections.length - 1) {
                navHover = 'next';
            }

            if (navHover) {
                isHoveringNavArea = true;
                customCursor.classList.add('active');
                document.body.classList.add('hide-native-cursor');
                section.dataset.navHover = navHover;
            } else {
                isHoveringNavArea = false;
                customCursor.classList.remove('active');
                document.body.classList.remove('hide-native-cursor');
                section.dataset.navHover = '';
            }
        });

        section.addEventListener('mouseleave', () => {
            isHoveringNavArea = false;
            customCursor.classList.remove('active');
            document.body.classList.remove('hide-native-cursor');
            section.dataset.navHover = '';
        });

        section.addEventListener('click', (e) => {
            const navHover = section.dataset.navHover;
            if (navHover) {
                const isClickable = e.target.closest('a, button, iframe, .tab-btn, .device-btn, .theme-toggle');
                if (!isClickable) {
                    // Hide cursor immediately on click to prevent stuttering
                    isHoveringNavArea = false;
                    customCursor.classList.remove('active');
                    document.body.classList.remove('hide-native-cursor');
                    section.dataset.navHover = '';

                    const headerOffset = 100; // Espaço do navbar (from updateStickyCards)

                    // Helper para achar o offset absoluto ignorando o efeito sticky visual
                    const getAbsoluteTop = (el) => {
                        let top = 0;
                        while (el) {
                            top += el.offsetTop;
                            el = el.offsetParent;
                        }
                        return top;
                    };

                    if (navHover === 'next' && index < navSections.length - 1) {
                        const targetElement = document.getElementById(sectionIds[index + 1]);
                        if (targetElement) {
                            const topOffset = getAbsoluteTop(targetElement) - headerOffset;
                            window.scrollTo({
                                top: topOffset,
                                behavior: 'smooth'
                            });
                        }
                    }
                }
            }
        });
    });

    /* ---------------------------------------------------- */
    /* 8. Magnetic Hover Elements                           */
    /* ---------------------------------------------------- */
    // Apenas botões da hero e tags da bio terão magnetismo, navbar não.
    const magneticElements = document.querySelectorAll('.hero .btn, .sobre-content .tag');
    magneticElements.forEach(elem => {
        elem.addEventListener('mousemove', (e) => {
            const rect = elem.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            elem.style.transition = 'transform 0.1s ease-out';
            elem.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
        });

        elem.addEventListener('mouseleave', () => {
            elem.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
            elem.style.transform = `translate(0px, 0px)`;

            setTimeout(() => {
                elem.style.transition = '';
                elem.style.transform = '';
            }, 500);
        });
    });

    /* ---------------------------------------------------- */
    /* 9. Interactive Grid (Hero)                           */
    /* ---------------------------------------------------- */
    const heroSection = document.getElementById('hero');
    if (heroSection) {
        heroSection.addEventListener('mousemove', (e) => {
            const rect = heroSection.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            // Salva coordenadas como variáveis CSS
            heroSection.style.setProperty('--mouse-x', `${x}px`);
            heroSection.style.setProperty('--mouse-y', `${y}px`);
        });
    }

    /* ---------------------------------------------------- */
    /* 10. 3D Tilt Effect on Bento Cards                    */
    /* ---------------------------------------------------- */
    const tiltCards = document.querySelectorAll('.bento-card, .ps-card');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -4; // max tilt degrees
            const rotateY = ((x - centerX) / centerX) * 4;

            card.style.transition = 'transform 0.1s ease-out, box-shadow 0.1s ease-out';
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            card.style.zIndex = '10'; // Elevando proximo card enquanto hover (tilt effect over others)
        });

        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s ease, box-shadow 0.5s ease';
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
            card.style.zIndex = '1';

            setTimeout(() => {
                card.style.transition = '';
                card.style.transform = '';
                card.style.zIndex = '';
            }, 500);
        });
    });

    // Sensor de Orientação para Mobile (Giroscópio)
    // Permite que os cards inclinem fisicamente ao mover o celular
    let isMobileDevice = false;

    // Pequeno truque para detectar se é um dispositivo touch (provavelmente mobile/tablet)
    if (window.matchMedia("(pointer: coarse)").matches || 'ontouchstart' in window) {
        isMobileDevice = true;
    }

    if (isMobileDevice) {
        // As vezes iOS pede permissão explícita para o giroscópio, mas em muitos Androids/iOS mais antigos funciona direto.
        // O efeito será contínuo em todos os tiltCards visíveis na tela
        window.addEventListener('deviceorientation', (e) => {
            if (!e.beta || !e.gamma) return;

            // beta: tilt front/back [-180, 180] -> limitaremos para o efeito
            // gamma: tilt left/right [-90, 90]

            // Limitando a inclinação para algo confortável visualmente (max 10-15 graus dependendo de como o usuário segura)
            // Valores bases ideais (celular na mão levemente inclinado para cima)
            let xTilt = (e.beta - 45) / 5; // Assumindo base de 45 graus na mão 
            let yTilt = e.gamma / 4;

            // Teto de rotação para evitar que o card vire de cabeça para baixo
            xTilt = Math.max(-8, Math.min(8, xTilt));
            yTilt = Math.max(-10, Math.min(10, yTilt));

            tiltCards.forEach(card => {
                // Checar se o card está visível antes de animar para poupar bateria/GPU
                const rect = card.getBoundingClientRect();
                if (rect.top < window.innerHeight && rect.bottom > 0) {
                    card.style.transform = `perspective(1000px) rotateX(${-xTilt}deg) rotateY(${yTilt}deg)`;
                    card.style.boxShadow = `${-yTilt * 2}px ${xTilt * 2 + 10}px 25px rgba(0, 0, 0, 0.1)`;
                }
            });
        });
    }

});

const appPreview = document.querySelector('#app-preview');
const appButtons = document.querySelectorAll('.apps-switch button');
const appUrls = { Verboo: 'https://verboo-git-portfolio-demo-pedros-projects-115d680e.vercel.app/?demo=portfolio', Tunoo: 'https://tunoo.pedrori.com/' };

for (const button of appButtons) {
    button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        const app = button.dataset.app;
        for (const choice of appButtons) {
            choice.classList.toggle('active', choice === button);
            choice.setAttribute('aria-pressed', String(choice === button));
        }
        appPreview.title = 'Experimentar ' + app;
        appPreview.src = appUrls[app];
    });
}

/* ---------------------------------------------------- */
/* 11. Language Toggle (PT-BR / EN)                     */
/* ---------------------------------------------------- */
(function () {
    // English translations keyed by the original Portuguese text
    // (whitespace-normalized). Text that is identical in both
    // languages (names, tags, URLs) is intentionally omitted.
    const translations = {
        'Alternar tema': 'Toggle theme',
        'Ver projetos': 'View projects',
        'Contato': 'Contact',
        'UX/UI DESIGNER • SERVICE DESIGNER • ESTRATÉGIA DE PRODUTO': 'UX/UI DESIGNER • SERVICE DESIGNER • PRODUCT STRATEGY',
        'Soluções técnicas que': 'Technical solutions that',
        'humanizam': 'humanize',
        'experiências digitais.': 'digital experiences.',
        'Traduzindo problemas complexos em experiências e jornadas digitais fluidas e escaláveis.': 'Translating complex problems into fluid, scalable digital experiences and journeys.',
        'Sobre mim': 'About me',
        'Computador 3D Ilustração': '3D computer illustration',
        '— QUEM SOU': '— WHO I AM',
        'Construo jornadas que unem': 'I build journeys that unite',
        'eficiência': 'efficiency',
        'e': 'and',
        'empatia': 'empathy',
        'Designer com pós-graduação em UX Design pelo Senac, focado em': 'Designer with a postgraduate degree in UX Design from Senac, focused on',
        'arquitetar soluções técnicas e otimizar jornadas de usuário': 'architecting technical solutions and optimizing user journeys',
        '. Minha experiência transita entre Produto, Engenharia e Sucesso do Cliente.': '. My experience spans Product, Engineering, and Customer Success.',
        'Utilizo a lógica de Operações e o repertório das Ciências Humanas para aplicar': 'I draw on Operations logic and a background in the Humanities to apply',
        'dados e IA em estratégias': 'data and AI to strategies',
        'que garantem a usabilidade de produtos digitais complexos — do primeiro toque até a fidelização.': 'that ensure the usability of complex digital products — from first touch to loyalty.',
        'Atualmente como': 'Currently working as a',
        'na': 'at',
        ', atuo como elo entre stakeholders e engenharia, traduzindo necessidades complexas em User Stories, fluxogramas e documentação funcional centrada no usuário.': ', I act as a bridge between stakeholders and engineering, translating complex needs into user stories, flowcharts, and user-centered functional documentation.',
        'Automação & No-Code': 'Automation & No-Code',
        'CRM & Dados': 'CRM & Data',
        'Produto & Gestão': 'Product & Management',
        '— PROJETO 1': '— PROJECT 1',
        'Verboo e Tunoo': 'Verboo and Tunoo',
        'Muitos dos apps que eu usava no dia a dia complicavam tarefas simples. Eu só queria ler um capítulo da Bíblia ou afinar o violão, mas antes precisava fechar um anúncio, esperar um vídeo terminar ou dispensar um pop-up oferecendo um plano pago. Foi daí que nasceram o': 'Many of the apps I used every day made simple tasks complicated. I just wanted to read a chapter of the Bible or tune my guitar, but first I had to close an ad, wait for a video to end, or dismiss a pop-up offering a paid plan. That is how',
        'e o': 'and',
        '. Criei os dois para a minha rotina e depois compartilhei com amigos, para que eles também pudessem ler e tocar sem anúncios nem assinaturas.': 'were born. I created both for my own routine and later shared them with friends, so they could also read and play without ads or subscriptions.',
        'Abrir Verboo': 'Open Verboo',
        'Abrir Tunoo': 'Open Tunoo',
        'Aplicativo em demonstração': 'App being demoed',
        'Experimentar Verboo': 'Try Verboo',
        'Experimentar Tunoo': 'Try Tunoo',
        '— PROJETO 2': '— PROJECT 2',
        'Landing Pages Responsivas para Campanhas': 'Responsive Landing Pages for Campaigns',
        'A CV desenvolve material evangelístico gratuito para igrejas utilizarem no evangelismo digital. As campanhas giram em torno de 3 assets principais:': 'CV develops free evangelistic material for churches to use in digital outreach. The campaigns revolve around 3 main assets:',
        'Vídeo evangelístico': 'Evangelistic video',
        'eBook com reflexões': 'eBook with reflections',
        'e um': 'and a',
        'Pacote de posts': 'Pack of posts',
        'para redes sociais.': 'for social media.',
        'Tudo isso era compilado em coleções sazonais (como Natal e Páscoa). Para isso, criávamos landing pages para divulgar e facilitar o acesso a esses assets. Simplesmente preenchendo um formulário, o usuário acessava diretamente o material para download via funil MRSS.': 'All of this was compiled into seasonal collections (such as Christmas and Easter). For that, we created landing pages to promote the assets and make them easy to access. By simply filling out a form, users could directly download the material through the MRSS funnel.',
        'O Problema': 'The Problem',
        'A antiga plataforma de hospedagem de recursos exigia um fluxo de login de alto esforço cognitivo, o que resultava em altas taxas de abandono. Além disso, a falta de storytelling visual desvalorizava o conteúdo, impactando negativamente as métricas de conversão.': 'The old resource-hosting platform required a login flow with high cognitive effort, which resulted in high abandonment rates. In addition, the lack of visual storytelling undervalued the content, negatively impacting conversion metrics.',
        'A Solução': 'The Solution',
        'Desenho de Landing Pages progressivas focadas em usabilidade e redução de atrito (frictionless design). As barreiras técnicas foram substituídas por jornadas narrativas, guiando o usuário de forma fluida para a conversão imediata (download via formulário direto), melhorando a acessibilidade ao material final.': 'Design of progressive landing pages focused on usability and friction reduction (frictionless design). Technical barriers were replaced with narrative journeys, smoothly guiding users to immediate conversion (download via a direct form) and improving access to the final material.',
        'De Onde Brota a Esperança': 'Where Hope Springs From',
        'Da Cruz à Luz': 'From the Cross to the Light',
        'Visualização Desktop': 'Desktop view',
        'Visualização Mobile': 'Mobile view',
        'Visualização Wireframe': 'Wireframe view',
        'Acesse por um computador para visualizar o Layout Desktop e os Wireframes estruturais.': 'Visit on a computer to view the desktop layout and the structural wireframes.',
        'Landing Page de Natal Desktop': 'Christmas landing page, desktop',
        'Landing Page de Natal Mobile': 'Christmas landing page, mobile',
        'Landing Page de Páscoa Desktop': 'Easter landing page, desktop',
        'Landing Page de Páscoa Mobile': 'Easter landing page, mobile',
        'Hero (De Onde Brota a Esperança)': 'Hero (Where Hope Springs From)',
        'Intro (Advento: uma estação de esperança)': 'Intro (Advent: a season of hope)',
        'Recurso em destaque (eBook)': 'Featured resource (eBook)',
        'Recursos (O que você encontra na coleção gratuita)': 'Resources (What you will find in the free collection)',
        'Recurso em destaque (Vídeo)': 'Featured resource (Video)',
        'Footer - Logo CV + Redes Sociais': 'Footer - CV logo + social media',
        'Hero (Da Cruz à Luz)': 'Hero (From the Cross to the Light)',
        'Intro (Ressurreição: o começo de um mundo novo)': 'Intro (Resurrection: the beginning of a new world)',
        'Formulário para Download': 'Download form',
        '— PROJETO 3': '— PROJECT 3',
        'O': 'The',
        'utiliza inteligência geográfica e campanhas digitais para conectar pessoas com dúvidas sobre a fé cristã diretamente a igrejas parceiras na sua região, através de LPs evangelísticas. O desafio central foi estruturar como a equipe de parcerias atraía, engajava e treinava essas igrejas (o cliente B2B da jornada).': 'uses geographic intelligence and digital campaigns to connect people with questions about the Christian faith directly to partner churches in their region, through evangelistic landing pages. The central challenge was structuring how the partnerships team attracted, engaged, and trained these churches (the B2B client of the journey).',
        'Abaixo apresento o': 'Below is the interactive',
        'interativo que redesenhei. O fluxo mapeia desde a Descoberta (Awareness) até o Relacionamento, sincronizando as interações do parceiro com as automações do sistema (HubSpot CRM) e os touchpoints humanos da equipe.': 'that I redesigned. The flow maps everything from Discovery (Awareness) to Relationship, synchronizing partner interactions with system automations (HubSpot CRM) and the team’s human touchpoints.',
        'A jornada B2B operava de forma fragmentada, gerando fricção no onboarding de parceiros. O desafio central era desenhar um ecossistema escalável de engajamento que automatizasse tarefas repetitivas, sem perder a personalização e os pontos de contato vitais da equipe.': 'The B2B journey operated in a fragmented way, creating friction in partner onboarding. The central challenge was to design a scalable engagement ecosystem that automated repetitive tasks without losing personalization and the team’s vital touchpoints.',
        'Mapeamento end-to-end da experiência através de um Service Blueprint. Ao estruturar os fluxos (frontstage e backstage) no HubSpot CRM, os gargalos operacionais foram eliminados, criando uma jornada híbrida estruturada e garantindo interações automatizadas no momento certo da curva de ativação do parceiro.': 'End-to-end mapping of the experience through a Service Blueprint. By structuring the flows (frontstage and backstage) in HubSpot CRM, operational bottlenecks were eliminated, creating a structured hybrid journey and ensuring automated interactions at the right moment in the partner activation curve.',
        '— PROJETO 4': '— PROJECT 4',
        'Workflows de Engajamento no HubSpot': 'Engagement Workflows in HubSpot',
        'Neste projeto, explorei fluxos de automação construídos dentro do': 'In this project, I explored automation flows built inside',
        'para dar suporte operacional às campanhas de landing pages focadas em download de assets evangelísticos (Projeto 2).': 'to provide operational support for the landing page campaigns focused on downloading evangelistic assets (Project 2).',
        'Ao conectar dados comportamentais (downloads) a fluxos de comunicação direcionada por e-mail e WhatsApp, o objetivo foi criar uma jornada contínua e aumentar expressivamente a adesão a novos materiais.': 'By connecting behavioral data (downloads) to targeted email and WhatsApp communication flows, the goal was to create a continuous journey and significantly increase uptake of new materials.',
        'A análise de dados indicou uma alta taxa de abandono na jornada pós-conversão: os usuários adquiriam apenas um infoproduto e não retornavam. Isso desperdiçava o ecossistema educacional completo da campanha e gerava um baixo Lifetime Value (LTV) de aquisição.': 'Data analysis showed a high abandonment rate in the post-conversion journey: users acquired only one digital product and did not return. This wasted the campaign’s complete educational ecosystem and generated a low acquisition Lifetime Value (LTV).',
        'Pesquisa e implementação de uma arquitetura de automação comportamental. Foram desenhadas lógicas condicionais no HubSpot que avaliam o último consumo do usuário para disparar réguas de relacionamento altamente contextualizadas. O impacto gerou a promoção orgânica do engajamento contínuo e a elevação da retenção.': 'Research and implementation of a behavioral automation architecture. Conditional logic was designed in HubSpot to evaluate the user’s most recent consumption and trigger highly contextualized relationship journeys. The impact was organic growth in continuous engagement and higher retention.',
        '— PROJETO 5': '— PROJECT 5',
        'UX Analítico': 'Analytical UX',
        'Auditoria Heurística de UX: App yesHEis': 'UX Heuristic Audit: yesHEis App',
        'é um aplicativo global da CV voltado ao evangelismo e ao discipulado prático, oferecendo vídeos, minicursos, desafios e uma comunidade ativa. Seu objetivo é ajudar cristãos a ganharem confiança para compartilhar sua fé no cotidiano.': 'is a global CV app focused on evangelism and practical discipleship, offering videos, mini-courses, challenges, and an active community. Its goal is to help Christians gain confidence to share their faith in everyday life.',
        'Neste estudo de caso, realizei uma': 'In this case study, I carried out a',
        'Avaliação Heurística de UX': 'UX Heuristic Evaluation',
        'focada na Aba de Cursos do aplicativo, utilizando como parâmetro as 10 Heurísticas de Nielsen (avaliação de especialista). O objetivo foi mapear atritos que impedem os usuários de manterem um ritmo consistente de aprendizado e transformação de intenção em prática.': 'focused on the app’s Courses tab, using Nielsen’s 10 Heuristics as the benchmark (expert evaluation). The goal was to map friction points that prevent users from maintaining a consistent learning pace and turning intention into practice.',
        'Interface Principal yesHEis': 'yesHEis main interface',
        'Acessibilidade': 'Accessibility',
        'Gravidade 2 (Menor)': 'Severity 2 (Minor)',
        'Violação:': 'Violation:',
        'Telas internas usam imagem com texto embutido.': 'Inner screens use images with embedded text.',
        'Heurística 5: Prevenção de erros': 'Heuristic 5: Error prevention',
        'Heurística 5': 'Heuristic 5',
        'Solução:': 'Solution:',
        'Desenvolver os quadros em componentes HTML e SVG reais para perfeita leitura de tela.': 'Build the frames as real HTML and SVG components for perfect screen reading.',
        'Descoberta e Filtros': 'Discovery and Filters',
        'Gravidade 3 (Maior)': 'Severity 3 (Major)',
        'Lista ampla de cursos sem opções de filtragem, ordenação ou busca por palavra-chave.': 'Large list of courses with no filtering, sorting, or keyword search options.',
        'Heurística 6: Reconhecimento em vez de memorização': 'Heuristic 6: Recognition rather than recall',
        'Heurística 6': 'Heuristic 6',
        'Implementar filtros verticais, ordenação por novidade e barra de busca direta.': 'Implement vertical filters, sorting by newest, and a direct search bar.',
        'Navegação nos Cursos': 'Course Navigation',
        'Estilo stories que permite apenas avançar.': 'Stories-style navigation that only allows moving forward.',
        'Heurística 3: Controle e liberdade do usuário': 'Heuristic 3: User control and freedom',
        'Heurística 3': 'Heuristic 3',
        'Permitir clique à esquerda para retroceder e adicionar botões persistentes de voltar.': 'Allow tapping on the left to go back and add persistent back buttons.',
        'Ajuda e Docs': 'Help and Docs',
        'Dúvidas como progressos e certificados sem resposta.': 'Questions about progress and certificates go unanswered.',
        'Heurística 10: Ajuda e documentação': 'Heuristic 10: Help and documentation',
        'Heurística 10': 'Heuristic 10',
        'Criar um bloco expansível ou Modal "Como funcionam os cursos?" no topo da grade.': 'Create an expandable block or a "How do courses work?" modal at the top of the grid.',
        'Sugestão: "Continue de onde parou"': 'Suggestion: "Continue where you left off"',
        'Iniciativa de Produto': 'Product Initiative',
        'Incluir um bloco persistente "Continuar Aprendendo" no topo da área da Aba Cursos, contendo o último treinamento acessado com a porcentagem de progresso visual de forma eficiente.': 'Include a persistent "Continue Learning" block at the top of the Courses tab, showing the most recently accessed training with its visual progress percentage, efficiently.',
        'Aba de Cursos yesHEis': 'yesHEis Courses tab',
        'O Maior Desafio': 'The Biggest Challenge',
        "Identificou-se que a ausência de modelos mentais de continuidade ('continue de onde parou') e de filtragem eficiente estava sobrecarregando severamente a carga cognitiva do usuário. Essa fricção na retomada dos estudos comprometia diretamente as métricas de retenção funcional (DAU/MAU) da aba.": "The absence of continuity mental models ('continue where you left off') and of efficient filtering was severely overloading the user’s cognitive load. This friction when resuming studies directly compromised the tab’s functional retention metrics (DAU/MAU).",
        'H7: Eficiência de uso | H10: Ajuda e documentação': 'H7: Flexibility and efficiency of use | H10: Help and documentation',
        'Heurística 7 e 10 Violadas': 'Heuristics 7 and 10 Violated'
    };

    const normalize = (text) => text.replace(/\s+/g, ' ').trim();
    const langToggleBtn = document.getElementById('lang-toggle');
    if (!langToggleBtn) return;

    // Collect translatable text nodes, keeping the original PT content
    const textNodes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            if (!normalize(node.nodeValue)) return NodeFilter.FILTER_REJECT;
            if (node.parentElement.closest('[data-i18n-skip], script, style')) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
        }
    });
    while (walker.nextNode()) {
        const node = walker.currentNode;
        textNodes.push({ node, original: node.nodeValue, key: normalize(node.nodeValue) });
    }

    // Collect translatable attributes
    const attrNames = ['alt', 'title', 'aria-label', 'data-tooltip'];
    const attrNodes = [];
    document.querySelectorAll('[alt], [title], [aria-label], [data-tooltip]').forEach((el) => {
        if (el.closest('[data-i18n-skip]')) return;
        attrNames.forEach((attr) => {
            const value = el.getAttribute(attr);
            if (value && normalize(value)) {
                attrNodes.push({ el, attr, original: value, key: normalize(value) });
            }
        });
    });

    function applyLanguage(lang) {
        const isEnglish = lang === 'en';
        document.documentElement.setAttribute('lang', isEnglish ? 'en' : 'pt-BR');

        textNodes.forEach(({ node, original, key }) => {
            if (isEnglish && translations[key]) {
                const leading = original.match(/^\s*/)[0];
                const trailing = original.match(/\s*$/)[0];
                node.nodeValue = leading + translations[key] + trailing;
            } else {
                node.nodeValue = original;
            }
        });

        attrNodes.forEach(({ el, attr, original, key }) => {
            el.setAttribute(attr, isEnglish && translations[key] ? translations[key] : original);
        });

        // The app preview iframe title changes with the selected app
        const appPreview = document.getElementById('app-preview');
        const activeApp = document.querySelector('.apps-switch button[aria-pressed="true"]');
        if (appPreview && activeApp) {
            appPreview.title = (isEnglish ? 'Try ' : 'Experimentar ') + activeApp.dataset.app;
        }

        langToggleBtn.textContent = isEnglish ? 'PT' : 'EN';
        langToggleBtn.setAttribute('aria-pressed', String(isEnglish));
        langToggleBtn.setAttribute('aria-label', isEnglish ? 'Mudar para português' : 'Switch to English');
        langToggleBtn.title = isEnglish ? 'Mudar para português' : 'Switch to English';

        try {
            localStorage.setItem('language', isEnglish ? 'en' : 'pt-BR');
        } catch (e) { /* storage unavailable: language just won't persist */ }
    }

    // Direct English link: pedrori.com/en (Vercel rewrites it to this page).
    // The URL always reflects the language: /en for English, / for Portuguese.
    function syncUrl(isEnglish) {
        if (!/^https?:$/.test(window.location.protocol)) return;
        const target = (isEnglish ? '/en' : '/') + window.location.hash;
        if (window.location.pathname + window.location.hash !== target) {
            window.history.replaceState(null, '', target);
        }
    }
    const baseApplyLanguage = applyLanguage;
    applyLanguage = function (lang) {
        baseApplyLanguage(lang);
        syncUrl(lang === 'en');
    };

    let currentLang = 'pt-BR';
    if (/^\/en\/?$/.test(window.location.pathname)) {
        currentLang = 'en';
    } else {
        try {
            if (localStorage.getItem('language') === 'en') currentLang = 'en';
        } catch (e) { /* keep PT-BR default */ }
    }
    applyLanguage(currentLang);

    langToggleBtn.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'pt-BR' : 'en';
        applyLanguage(currentLang);
    });

    // Keep the iframe title in the current language when switching apps
    document.querySelectorAll('.apps-switch button').forEach((button) => {
        button.addEventListener('click', () => applyLanguage(currentLang));
    });
})();
