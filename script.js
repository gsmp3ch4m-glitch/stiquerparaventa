document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('tags-container');
    const globalTextInp = document.getElementById('global-text');
    const globalPriceInp = document.getElementById('global-price');
    const globalFeaturesInp = document.getElementById('global-features');
    const applyBtn = document.getElementById('apply-all');
    const clearBtn = document.getElementById('clear-target');
    const targetSelect = document.getElementById('edit-target');

    const countSelect = document.getElementById('tags-count');
    const designSelect = document.getElementById('design-style');
    const sizeLabelInp = document.getElementById('size-label');
    const labelYInp = document.getElementById('label-y');
    const sizePriceInp = document.getElementById('size-price');
    const colorStrokeInp = document.getElementById('color-stroke');
    const colorTextInp = document.getElementById('color-text');
    const modeInputs = document.querySelectorAll('input[name="display-mode"]');

    const DESIGNS = {
        star: '<path d="M100 0 L115 45 L160 35 L145 80 L190 100 L145 120 L160 165 L115 155 L100 200 L85 155 L40 165 L55 120 L10 100 L55 80 L40 35 L85 45 Z" fill="none" stroke="var(--tag-stroke-color)" stroke-width="4" stroke-linejoin="round" />',
        classic: '<rect x="5" y="5" width="190" height="190" rx="10" fill="none" stroke="var(--tag-stroke-color)" stroke-width="4"/><rect x="12" y="12" width="176" height="176" rx="8" fill="none" stroke="var(--tag-stroke-color)" stroke-width="2"/>',
        badge: '<circle cx="100" cy="100" r="95" fill="none" stroke="var(--tag-stroke-color)" stroke-width="5" stroke-dasharray="8 4"/><circle cx="100" cy="100" r="85" fill="none" stroke="var(--tag-stroke-color)" stroke-width="2"/>',
        tag: '<path d="M10 50 L10 180 Q10 190 20 190 L180 190 Q190 190 190 180 L190 50 L140 10 L60 10 Z" fill="none" stroke="var(--tag-stroke-color)" stroke-width="4"/><circle cx="100" cy="30" r="8" fill="none" stroke="var(--tag-stroke-color)" stroke-width="2"/>',
        ribbon: '<path d="M10 40 L190 40 L190 160 L100 140 L10 160 Z" fill="none" stroke="var(--tag-stroke-color)" stroke-width="4"/><path d="M10 60 L190 60 M10 140 L190 140" fill="none" stroke="var(--tag-stroke-color)" stroke-width="2" stroke-dasharray="4 4"/>'
    };

    function getMode() {
        return document.querySelector('input[name="display-mode"]:checked').value;
    }

    function formatFeatures(text) {
        if (!text.trim()) return '';
        return '<ul class="tag-features-list">' +
            text.split('\n')
                .filter(line => line.trim() !== '')
                .map(line => `<li>${line.replace(/^\. ?/, '')}</li>`)
                .join('') +
            '</ul>';
    }

    function createTag(index, label, price, features = "") {
        const div = document.createElement('div');
        const mode = getMode();
        div.className = `tag-item mode-${mode}`;
        div.dataset.index = index;
        const designKey = designSelect.value;

        div.innerHTML = `
            <svg class="tag-svg" viewBox="0 0 200 200" preserveAspectRatio="none">
                ${DESIGNS[designKey]}
            </svg>
            <div class="tag-content">
                <span class="tag-label" contenteditable="true">${label}</span>
                <div class="tag-price-container">
                    <span class="tag-currency">S/</span>
                    <span class="tag-price" contenteditable="true">${price}</span>
                </div>
                <div class="tag-features" contenteditable="true">${formatFeatures(features)}</div>
            </div>
        `;

        // Sync back to panel if edited directly
        div.querySelectorAll('[contenteditable]').forEach(el => {
            el.addEventListener('input', () => {
                if (targetSelect.value == index) {
                    globalTextInp.value = div.querySelector('.tag-label').textContent;
                    if (mode === 'price') {
                        globalPriceInp.value = div.querySelector('.tag-price').textContent;
                    } else {
                        // Features syncing back is complex due to HTML structure,
                        // but we'll prioritize panel-to-tag sync as requested.
                    }
                }
            });
        });

        return div;
    }

    function updateGrid() {
        const count = parseInt(countSelect.value);
        const currentData = Array.from(container.querySelectorAll('.tag-item')).map(tag => ({
            label: tag.querySelector('.tag-label').textContent,
            price: tag.querySelector('.tag-price').textContent,
            features: tag.querySelector('.tag-features').innerText // Use innerText to get raw text from list
        }));

        container.innerHTML = '';
        container.className = `tags-grid grid-${count}`;

        // Update Target Select
        const currentTarget = targetSelect.value;
        targetSelect.innerHTML = '<option value="all">Todas las etiquetas</option>';

        for (let i = 0; i < count; i++) {
            const data = currentData[i] || { label: "¡OFERTA!", price: "9.90", features: "" };
            container.appendChild(createTag(i, data.label, data.price, data.features));

            const opt = document.createElement('option');
            opt.value = i;
            opt.textContent = `Etiqueta ${i + 1}`;
            targetSelect.appendChild(opt);
        }

        if (currentTarget < count) targetSelect.value = currentTarget;
        highlightTarget();
    }

    function highlightTarget() {
        const val = targetSelect.value;
        const mode = getMode();
        document.querySelectorAll('.tag-item').forEach(tag => {
            tag.classList.toggle('active-target', tag.dataset.index === val);
        });

        if (val !== 'all') {
            const tag = container.querySelector(`.tag-item[data-index="${val}"]`);
            if (tag) { // Added check for tag existence
                globalTextInp.value = tag.querySelector('.tag-label').textContent;
                globalPriceInp.value = tag.querySelector('.tag-price').textContent;
                globalFeaturesInp.value = tag.querySelector('.tag-features').innerText;
            }
        }
    }

    function syncStyles() {
        document.documentElement.style.setProperty('--tag-stroke-color', colorStrokeInp.value);
        document.documentElement.style.setProperty('--tag-text-color', colorTextInp.value);
        document.documentElement.style.setProperty('--tag-label-size', `${sizeLabelInp.value}px`);
        document.documentElement.style.setProperty('--tag-label-y', `${labelYInp.value}px`);
        document.documentElement.style.setProperty('--tag-price-size', `${sizePriceInp.value}px`);
    }

    function updateContent() {
        const target = targetSelect.value;
        const label = globalTextInp.value;
        const price = globalPriceInp.value;
        const features = globalFeaturesInp.value;
        const mode = getMode();

        const targets = target === 'all'
            ? document.querySelectorAll('.tag-item')
            : [container.querySelector(`.tag-item[data-index="${target}"]`)];

        targets.forEach(tag => {
            if (tag) {
                tag.className = `tag-item mode-${mode}` + (tag.classList.contains('active-target') ? ' active-target' : '');
                tag.querySelector('.tag-label').textContent = label;
                tag.querySelector('.tag-price').textContent = price;
                tag.querySelector('.tag-features').innerHTML = formatFeatures(features);
            }
        });
    }

    // Auto-dot on Enter for features
    globalFeaturesInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const start = globalFeaturesInp.selectionStart;
            const end = globalFeaturesInp.selectionEnd;
            const value = globalFeaturesInp.value;

            globalFeaturesInp.value = value.substring(0, start) + "\n. " + value.substring(end);
            globalFeaturesInp.selectionStart = globalFeaturesInp.selectionEnd = start + 3;
            updateContent();
        }
    });

    // Mode switching handler
    modeInputs.forEach(input => {
        input.addEventListener('change', () => {
            const mode = getMode();
            document.getElementById('price-input-group').style.display = mode === 'price' ? 'block' : 'none';
            document.getElementById('features-input-group').style.display = mode === 'features' ? 'block' : 'none';
            updateContent();
        });
    });

    // Event Listeners
    applyBtn.addEventListener('click', () => {
        targetSelect.value = 'all';
        globalTextInp.value = "¡OFERTA!";
        globalPriceInp.value = "9.90";
        globalFeaturesInp.value = ". ";
        updateContent();
        highlightTarget();
    });

    clearBtn.addEventListener('click', () => {
        globalTextInp.value = "";
        globalPriceInp.value = "";
        globalFeaturesInp.value = "";
        updateContent();
    });

    [globalTextInp, globalPriceInp, globalFeaturesInp].forEach(inp => {
        inp.addEventListener('input', updateContent);
    });

    targetSelect.addEventListener('change', highlightTarget);
    countSelect.addEventListener('change', updateGrid);
    designSelect.addEventListener('change', updateGrid);

    [sizeLabelInp, labelYInp, sizePriceInp, colorStrokeInp, colorTextInp].forEach(input => {
        input.addEventListener('input', syncStyles);
    });

    // Initial load
    syncStyles();
    updateGrid();
    // Start with a point in features if mode switching is used
    if (globalFeaturesInp.value === "") globalFeaturesInp.value = ". ";
});
