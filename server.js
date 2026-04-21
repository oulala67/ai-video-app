server.js
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">
    <title>AI Video Studio - Générateur vidéo pour réseaux sociaux</title>
    <style>
        * {
            box-sizing: border-box;
            font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        body {
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            min-height: 100vh;
            margin: 0;
            padding: 2rem 1rem;
        }
        .app {
            max-width: 1300px;
            margin: 0 auto;
        }
        h1 {
            text-align: center;
            color: white;
            font-weight: 700;
            font-size: 2rem;
            margin-bottom: 0.5rem;
            text-shadow: 0 2px 5px rgba(0,0,0,0.2);
        }
        .sub {
            text-align: center;
            color: #cbd5e6;
            margin-bottom: 2rem;
        }
        .two-columns {
            display: flex;
            flex-wrap: wrap;
            gap: 1.5rem;
        }
        .panel {
            flex: 1;
            min-width: 280px;
            background: rgba(255,255,255,0.95);
            border-radius: 1.5rem;
            padding: 1.5rem;
            box-shadow: 0 20px 35px -12px rgba(0,0,0,0.3);
            backdrop-filter: blur(2px);
        }
        .panel h2 {
            margin-top: 0;
            font-size: 1.4rem;
            border-left: 4px solid #3b82f6;
            padding-left: 0.8rem;
        }
        label {
            font-weight: 600;
            display: block;
            margin: 1rem 0 0.3rem 0;
        }
        input, textarea, select {
            width: 100%;
            padding: 0.7rem;
            border: 1px solid #cbd5e1;
            border-radius: 1rem;
            font-size: 0.9rem;
        }
        .api-key-note {
            font-size: 0.75rem;
            color: #475569;
            margin-top: 0.2rem;
        }
        button {
            background: #3b82f6;
            color: white;
            border: none;
            padding: 0.7rem 1.2rem;
            border-radius: 2rem;
            font-weight: 600;
            cursor: pointer;
            transition: 0.2s;
            margin-top: 1rem;
            width: 100%;
        }
        button:hover {
            background: #2563eb;
            transform: scale(0.98);
        }
        .script-preview {
            background: #f8fafc;
            border-radius: 1rem;
            padding: 1rem;
            margin: 1rem 0;
            white-space: pre-wrap;
            font-size: 0.9rem;
            border: 1px solid #e2e8f0;
        }
        .hook-badge {
            background: #f59e0b20;
            border-left: 3px solid #f59e0b;
            padding: 0.5rem;
            font-weight: bold;
            margin-bottom: 1rem;
        }
        .video-preview {
            background: #000;
            border-radius: 1rem;
            overflow: hidden;
            text-align: center;
            margin-top: 1rem;
        }
        canvas {
            width: 100%;
            max-width: 400px;
            height: auto;
            background: radial-gradient(circle at 30% 10%, #1e1a3a, #0b0b1a);
            border-radius: 1rem;
            display: block;
            margin: 0 auto;
        }
        .video-controls {
            display: flex;
            gap: 0.8rem;
            margin-top: 1rem;
            flex-wrap: wrap;
        }
        .video-controls button {
            flex: 1;
            background: #2d3a5e;
        }
        .download-btn {
            background: #10b981;
        }
        .loader {
            display: inline-block;
            width: 16px;
            height: 16px;
            border: 2px solid white;
            border-radius: 50%;
            border-top-color: transparent;
            animation: spin 0.6s linear infinite;
            vertical-align: middle;
            margin-right: 6px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .status {
            font-size: 0.8rem;
            margin-top: 0.5rem;
            color: #475569;
        }
        @media (max-width: 800px) {
            .two-columns { flex-direction: column; }
        }
    </style>
</head>
<body>
<div class="app">
    <h1>🎬 AI Video Studio</h1>
    <div class="sub">Génère des vidéos virales avec script + hook</div>

    <div class="two-columns">
        <!-- Panneau de configuration -->
        <div class="panel">
            <h2>📝 1. Générer script & hook</h2>
            <label>Clé API OpenAI (obligatoire pour l'IA réelle)</label>
            <input type="password" id="apiKey" placeholder="sk-..." autocomplete="off">
            <div class="api-key-note">🔑 Ta clé reste dans ton navigateur. Sinon, mode démo (script factice).</div>

            <label>Thème / sujet de la vidéo</label>
            <input type="text" id="topic" placeholder="ex: 3 astuces pour mieux dormir, comment gagner en confiance..." value="3 astuces productivité matinale">

            <button id="generateScriptBtn">✨ Générer script + hook (IA)</button>

            <div id="scriptResult" style="display: none;">
                <label>🎣 Hook (phrase d'accroche)</label>
                <textarea id="hookText" rows="2" placeholder="Hook généré..."></textarea>

                <label>📜 Script complet (une ligne par scène / par texte)</label>
                <textarea id="fullScript" rows="5" placeholder="Script généré..."></textarea>

                <div class="status" id="genStatus"></div>
            </div>
        </div>

        <!-- Panneau vidéo -->
        <div class="panel">
            <h2>🎥 2. Créer la vidéo</h2>
            <label>Durée par scène (secondes)</label>
            <input type="number" id="durationPerScene" value="3" step="0.5" min="1" max="8">

            <label>Couleur du fond (dégradé dynamique)</label>
            <select id="bgStyle">
                <option value="purple">🌌 Violet profond</option>
                <option value="sunset">🌅 Coucher de soleil</option>
                <option value="ocean">🌊 Océan</option>
                <option value="forest">🌿 Forêt</option>
            </select>

            <div class="video-preview">
                <canvas id="videoCanvas" width="400" height="600"></canvas>
            </div>

            <div class="video-controls">
                <button id="previewBtn">▶️ Prévisualiser animation</button>
                <button id="generateVideoBtn" class="download-btn">📀 Générer & télécharger vidéo</button>
            </div>
            <div id="videoStatus" class="status"></div>
        </div>
    </div>
</div>

<script>
    // Éléments DOM
    const apiKeyInput = document.getElementById('apiKey');
    const topicInput = document.getElementById('topic');
    const generateBtn = document.getElementById('generateScriptBtn');
    const scriptResultDiv = document.getElementById('scriptResult');
    const hookTextarea = document.getElementById('hookText');
    const fullScriptTextarea = document.getElementById('fullScript');
    const genStatusSpan = document.getElementById('genStatus');
    const videoCanvas = document.getElementById('videoCanvas');
    const durationInput = document.getElementById('durationPerScene');
    const bgStyleSelect = document.getElementById('bgStyle');
    const previewBtn = document.getElementById('previewBtn');
    const generateVideoBtn = document.getElementById('generateVideoBtn');
    const videoStatusSpan = document.getElementById('videoStatus');

    let currentHook = "";
    let currentScriptLines = []; // tableau de phrases (chaque scène)

    // ---------- 1. Appel OpenAI (ou fallback démo) ----------
    async function callOpenAI(prompt) {
        const apiKey = apiKeyInput.value.trim();
        if (!apiKey) {
            // Mode démo : retourne un script factice
            return {
                hook: "🚀 L'astuce qui change tout !",
                script: "Scène 1 : Commence par une question.\nScène 2 : Donne la solution miracle.\nScène 3 : Appelle à l'action (like, partage)."
            };
        }
        try {
            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "gpt-3.5-turbo",
                    messages: [
                        { role: "system", content: "Tu es un expert en création de contenu viral pour TikTok/Reels. Génère un HOOK accrocheur (max 10 mots) et un SCRIPT court (3 à 5 lignes) adapté à des vidéos verticales. Chaque ligne sera une scène. Format exact: HOOK: ... | SCRIPT: ligne1\\nligne2\\nligne3" },
                        { role: "user", content: `Sujet: ${prompt}. Génère un hook et un script engageant.` }
                    ],
                    temperature: 0.9,
                    max_tokens: 250
                })
            });
            const data = await response.json();
            if (data.error) throw new Error(data.error.message);
            const content = data.choices[0].message.content;
            // Extraction
            let hook = "Découvre ce secret !";
            let script = "Scène 1\nScène 2\nScène 3";
            const hookMatch = content.match(/HOOK:\s*(.+?)(\||$)/i);
            if (hookMatch) hook = hookMatch[1].trim();
            const scriptMatch = content.match(/SCRIPT:\s*([\s\S]+)/i);
            if (scriptMatch) script = scriptMatch[1].trim();
            return { hook, script };
        } catch (err) {
            console.error(err);
            genStatusSpan.innerText = "Erreur API, utilisation du mode démo.";
            return {
                hook: "⚠️ Erreur API, mais voici un exemple",
                script: "Étape 1 : Identifie ton problème.\nÉtape 2 : Applique cette méthode.\nÉtape 3 : Partage la vidéo !"
            };
        }
    }

    generateBtn.addEventListener('click', async () => {
        const topic = topicInput.value.trim();
        if (!topic) {
            alert("Veuillez entrer un thème.");
            return;
        }
        genStatusSpan.innerHTML = '<span class="loader"></span> Génération en cours...';
        scriptResultDiv.style.display = 'block';
        const { hook, script } = await callOpenAI(topic);
        currentHook = hook;
        hookTextarea.value = hook;
        fullScriptTextarea.value = script;
        // Convertir script en lignes non vides
        currentScriptLines = script.split('\n').filter(line => line.trim().length > 0);
        if (currentScriptLines.length === 0) currentScriptLines = ["Contenu généré automatiquement"];
        genStatusSpan.innerHTML = "✅ Script généré ! Tu peux modifier le texte ci-dessus.";
    });

    // Mettre à jour currentScriptLines quand l'utilisateur édite le script
    fullScriptTextarea.addEventListener('input', () => {
        currentScriptLines = fullScriptTextarea.value.split('\n').filter(l => l.trim().length > 0);
        if (currentScriptLines.length === 0) currentScriptLines = ["Modifie le script"];
    });
    hookTextarea.addEventListener('input', () => {
        currentHook = hookTextarea.value;
    });

    // ---------- 2. Moteur d'animation vidéo (canvas + MediaRecorder) ----------
    let animationId = null;
    let mediaRecorder = null;
    let recordedChunks = [];

    function getGradient(ctx, width, height, style) {
        const grad = ctx.createLinearGradient(0, 0, width, height);
        switch(style) {
            case 'sunset':
                grad.addColorStop(0, '#ff7e5f');
                grad.addColorStop(1, '#feb47b');
                break;
            case 'ocean':
                grad.addColorStop(0, '#00c6fb');
                grad.addColorStop(1, '#005bea');
                break;
            case 'forest':
                grad.addColorStop(0, '#11998e');
                grad.addColorStop(1, '#38ef7d');
                break;
            default: // purple
                grad.addColorStop(0, '#8E2DE2');
                grad.addColorStop(1, '#4A00E0');
        }
        return grad;
    }

    // Dessiner une scène avec un texte
    function drawScene(ctx, canvas, text, hookText, progress = 1.0, isHookScene = false) {
        const w = canvas.width, h = canvas.height;
        // fond gradient
        const bgStyle = bgStyleSelect.value;
        ctx.fillStyle = getGradient(ctx, w, h, bgStyle);
        ctx.fillRect(0, 0, w, h);
        
        // ajouter des cercles décoratifs
        ctx.globalAlpha = 0.2;
        for(let i=0;i<5;i++) {
            ctx.beginPath();
            ctx.arc(w*Math.random(), h*Math.random(), 30+Math.random()*60, 0, Math.PI*2);
            ctx.fillStyle = "white";
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        
        // Texte principal
        let displayText = isHookScene ? `🔥 ${hookText}` : text;
        if (!isHookScene && !displayText) displayText = "✨ Contenu";
        
        ctx.font = `bold ${Math.floor(w/12)}px "Inter", system-ui`;
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "black";
        ctx.shadowBlur = 10;
        ctx.textAlign = "center";
        
        // Effet de fondu / apparition simple (progress de 0 à 1)
        ctx.globalAlpha = Math.min(1, progress * 1.2);
        
        // découpage du texte en lignes si trop long
        const words = displayText.split(' ');
        let lines = [];
        let currentLine = '';
        for(let word of words) {
            let testLine = currentLine ? currentLine + ' ' + word : word;
            let metrics = ctx.measureText(testLine);
            if(metrics.width > w - 60 && currentLine !== '') {
                lines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = testLine;
            }
        }
        if(currentLine) lines.push(currentLine);
        if(lines.length === 0) lines = [displayText];
        
        const lineHeight = ctx.fontSize || 50;
        const startY = h/2 - (lines.length-1)*lineHeight/2;
        lines.forEach((line, idx) => {
            ctx.fillText(line, w/2, startY + idx * lineHeight);
        });
        
        // petit logo ou timestamp
        ctx.font = "14px monospace";
        ctx.fillStyle = "#ffffffcc";
        ctx.fillText("✨ AI Studio", w-80, h-20);
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    }

    async function generateVideoFromScript(hook, lines, durationPerScene) {
        return new Promise((resolve, reject) => {
            const canvas = videoCanvas;
            const ctx = canvas.getContext('2d');
            const stream = canvas.captureStream(30); // 30 fps
            mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
            recordedChunks = [];
            
            mediaRecorder.ondataavailable = (e) => {
                if(e.data.size > 0) recordedChunks.push(e.data);
            };
            mediaRecorder.onstop = () => {
                const blob = new Blob(recordedChunks, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `video_${Date.now()}.webm`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                resolve();
            };
            
            mediaRecorder.start();
            
            let sceneIndex = 0;
            let startTime = performance.now();
            let globalStart = startTime;
            const scenes = [];
            // première scène: hook (si hook non vide)
            if(hook && hook.trim() !== "") {
                scenes.push({ type: 'hook', text: hook, duration: Math.min(3, durationPerScene) });
            }
            for(let line of lines) {
                scenes.push({ type: 'script', text: line, duration: durationPerScene });
            }
            if(scenes.length === 0) scenes.push({ type: 'script', text: "Contenu", duration: 2 });
            
            let currentScene = 0;
            let sceneStartReal = performance.now();
            
            function animateFrame(now) {
                if (!mediaRecorder || mediaRecorder.state !== 'recording') return;
                const elapsed = (now - sceneStartReal) / 1000;
                if(currentScene >= scenes.length) {
                    // fin de toutes les scènes
                    mediaRecorder.stop();
                    return;
                }
                const scene = scenes[currentScene];
                const progress = Math.min(1, elapsed / scene.duration);
                if(scene.type === 'hook') {
                    drawScene(ctx, canvas, "", scene.text, progress, true);
                } else {
                    drawScene(ctx, canvas, scene.text, "", progress, false);
                }
                if(elapsed >= scene.duration) {
                    currentScene++;
                    sceneStartReal = now;
                }
                requestAnimationFrame(animateFrame);
            }
            requestAnimationFrame(animateFrame);
        });
    }
    
    // Prévisualisation sans enregistrement
    let previewActive = false;
    let previewAnimId = null;
    function previewAnimation() {
        if(previewAnimId) cancelAnimationFrame(previewAnimId);
        const canvas = videoCanvas;
        const ctx = canvas.getContext('2d');
        const hook = hookTextarea.value.trim();
        const lines = currentScriptLines;
        const duration = parseFloat(durationInput.value);
        const scenes = [];
        if(hook) scenes.push({ type: 'hook', text: hook, duration: Math.min(3, duration) });
        for(let line of lines) scenes.push({ type: 'script', text: line, duration: duration });
        if(scenes.length === 0) scenes.push({ type: 'script', text: "Aucun script", duration: 2 });
        
        let currentScene = 0;
        let sceneStart = performance.now();
        
        function drawPreview(now) {
            const elapsed = (now - sceneStart) / 1000;
            if(currentScene >= scenes.length) {
                cancelAnimationFrame(previewAnimId);
                previewAnimId = null;
                // reset au premier frame
                drawScene(ctx, canvas, scenes[0]?.type==='hook'? "" : scenes[0]?.text, scenes[0]?.type==='hook'? scenes[0].text : "", 1, scenes[0]?.type==='hook');
                return;
            }
            const scene = scenes[currentScene];
            const progress = Math.min(1, elapsed / scene.duration);
            if(scene.type === 'hook') {
                drawScene(ctx, canvas, "", scene.text, progress, true);
            } else {
                drawScene(ctx, canvas, scene.text, "", progress, false);
            }
            if(elapsed >= scene.duration) {
                currentScene++;
                sceneStart = now;
            }
            previewAnimId = requestAnimationFrame(drawPreview);
        }
        previewAnimId = requestAnimationFrame(drawPreview);
    }
    
    previewBtn.addEventListener('click', () => {
        if(previewAnimId) cancelAnimationFrame(previewAnimId);
        previewAnimation();
        videoStatusSpan.innerText = "🔁 Prévisualisation en boucle... (recharge la page pour arrêter)";
    });
    
    generateVideoBtn.addEventListener('click', async () => {
        if(!currentScriptLines.length && !hookTextarea.value.trim()) {
            alert("Génère d'abord un script ou écris du texte.");
            return;
        }
        const hook = hookTextarea.value.trim();
        const lines = currentScriptLines.filter(l=>l.trim() !== "");
        const duration = parseFloat(durationInput.value);
        if(isNaN(duration) || duration <= 0) durationPerScene.value = 2;
        videoStatusSpan.innerHTML = '<span class="loader"></span> Génération de la vidéo en cours... (peut prendre quelques secondes)';
        try {
            await generateVideoFromVideo(hook, lines, duration);
            videoStatusSpan.innerHTML = "✅ Vidéo générée et téléchargée !";
        } catch(e) {
            videoStatusSpan.innerHTML = "❌ Erreur: " + e.message;
        }
    });
    
    async function generateVideoFromVideo(hook, lines, duration) {
        return new Promise((resolve, reject) => {
            const canvas = videoCanvas;
            const ctx = canvas.getContext('2d');
            const stream = canvas.captureStream(30);
            mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
            recordedChunks = [];
            mediaRecorder.ondataavailable = (e) => { if(e.data.size) recordedChunks.push(e.data); };
            mediaRecorder.onstop = () => {
                const blob = new Blob(recordedChunks, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `social_video_${Date.now()}.webm`;
                a.click();
                URL.revokeObjectURL(url);
                resolve();
            };
            mediaRecorder.start();
            
            const scenes = [];
            if(hook) scenes.push({ type: 'hook', text: hook, dur: Math.min(3, duration) });
            for(let line of lines) scenes.push({ type: 'script', text: line, dur: duration });
            if(scenes.length === 0) scenes.push({ type: 'script', text: "Contenu", dur: 2 });
            
            let idx = 0;
            let sceneStart = performance.now();
            function recordFrame(now) {
                if(mediaRecorder.state !== 'recording') return;
                const elapsed = (now - sceneStart) / 1000;
                if(idx >= scenes.length) {
                    mediaRecorder.stop();
                    return;
                }
                const scene = scenes[idx];
                const progress = Math.min(1, elapsed / scene.dur);
                if(scene.type === 'hook') drawScene(ctx, canvas, "", scene.text, progress, true);
                else drawScene(ctx, canvas, scene.text, "", progress, false);
                
                if(elapsed >= scene.dur) {
                    idx++;
                    sceneStart = now;
                }
                requestAnimationFrame(recordFrame);
            }
            requestAnimationFrame(recordFrame);
        });
    }
    
    // initialisation: dessin statique
    const ctx = videoCanvas.getContext('2d');
    drawScene(ctx, videoCanvas, "Génère ton script", "Hook", 1, false);
</script>
</body>
</html>
