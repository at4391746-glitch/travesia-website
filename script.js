document.addEventListener('DOMContentLoaded', () => {
    const destinationInput = document.getElementById('destination');
    const cityInput = document.getElementById('city');
    const citySuggestions = document.getElementById('city-suggestions');
    const cityError = document.getElementById('city-error');
    const cityErrorText = document.getElementById('city-error-text');
    const softWarning = document.getElementById('city-soft-warning');
    const cityInputGroup = document.getElementById('city-group');
    const modal = document.getElementById('package-form-modal');
    const quoteForm = document.getElementById('quote-form');
    const closeForm = document.getElementById('close-form');
    const hamburger = document.getElementById('hamburger');
    const menu = document.getElementById('dropdownMenu');

    // --- Hamburger ---
    if (hamburger && menu) {
        hamburger.addEventListener('click', (e) => {
            e.preventDefault(); e.stopPropagation();
            hamburger.classList.toggle('active'); menu.classList.toggle('open');
        });
    }
    document.addEventListener('click', (e) => {
        if (menu && menu.classList.contains('open')) {
            if (!menu.contains(e.target) && !hamburger.contains(e.target)) {
                hamburger.classList.remove('active'); menu.classList.remove('open');
            }
        }
    }, true);

    // --- Modal open / close - FRESH ONLY HERE, never on Destination change ---
    const openModal = (e) => {
        if (e) e.preventDefault();
        if (modal) modal.classList.add('show-modal');
        if (hamburger && menu) { hamburger.classList.remove('active'); menu.classList.remove('open'); }
    };
    document.querySelectorAll('.package-card[data-destination]').forEach(card => {
        card.addEventListener('click', function(e) {
            e.preventDefault();
            const destName = this.getAttribute('data-destination');
            if (quoteForm) quoteForm.reset();
            if (modal) modal.classList.add('show-modal');
            if (destinationInput && destName) {
                destinationInput.value = destName;
                updateCityData(destName);
            }
            hideSoft();
        });
    });
    const navPackages = document.getElementById('nav-packages');
    const mobilePackages = document.getElementById('mobile-nav-packages');
    if (navPackages) navPackages.addEventListener('click', openModal);
    if (mobilePackages) mobilePackages.addEventListener('click', openModal);
    const ctaBtn = document.getElementById('cta-open-form');
    if (ctaBtn) ctaBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (quoteForm) quoteForm.reset();
        if (destinationInput) destinationInput.value = '';
        updateCityData('');
        hideSoft();
        if (modal) modal.classList.add('show-modal');
    });
    if (closeForm) closeForm.addEventListener('click', () => {
        if (modal) modal.classList.remove('show-modal');
        if (quoteForm) quoteForm.reset();
        hideSoft();
    });
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            if (modal) modal.classList.remove('show-modal');
            if (quoteForm) quoteForm.reset();
            hideSoft();
        }
    });

    // --- Date min = tomorrow ---
    const dateInput = document.getElementById('date');
    let formattedDate = '';
    if (dateInput) {
        const today = new Date(); today.setDate(today.getDate() + 1);
        formattedDate = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
        dateInput.setAttribute('min', formattedDate);
    }

    // --- Data ---
    const VALID_DESTINATIONS = ["sri lanka","singapore","indonesia","japan","thailand","vietnam","uae","bhutan","himachal pradesh","kashmir","kerala","north east"];
    const allowedCities = {
        "sri lanka": ["Colombo","Kandy","Ella","Galle","Negombo","Nuwara Eliya","Sigiriya","Mirissa"],
        "singapore": ["Marina Bay","Sentosa","Orchard Road","Chinatown","Little India"],
        "indonesia": ["Bali","Jakarta","Ubud","Seminyak","Surabaya","Yogyakarta"],
        "japan": ["Tokyo","Kyoto","Osaka","Hiroshima","Sapporo","Nara"],
        "thailand": ["Bangkok","Phuket","Krabi","Chiang Mai","Pattaya","Koh Samui"],
        "vietnam": ["Hanoi","Halong Bay","Ho Chi Minh City","Da Nang","Hoi An"],
        "uae": ["Dubai","Abu Dhabi","Sharjah","Ras Al Khaimah","Ajman"],
        "bhutan": ["Thimphu","Paro","Punakha","Phobjikha Valley"],
        "himachal pradesh": ["Shimla","Manali","Dharamshala","Kasol","Spiti"],
        "kashmir": ["Srinagar","Gulmarg","Pahalgam","Sonmarg","Jammu"],
        "kerala": ["Munnar","Alleppey","Kochi","Kovalam","Thekkady","Wayanad"],
        "north east": ["Darjeeling","Gangtok","Shillong","Kaziranga","Tawang","Ziro","Pelling","Lachung","Guwahati","Dispur"]
    };
    const DEST_TO_LOCATION = {
        "sri lanka": { country: "Sri Lanka" }, "singapore": { country: "Singapore" },
        "indonesia": { country: "Indonesia" }, "japan": { country: "Japan" },
        "thailand": { country: "Thailand" }, "vietnam": { country: "Vietnam" },
        "uae": { country: "United Arab Emirates" }, "bhutan": { country: "Bhutan" },
        "himachal pradesh": { country: "India", state: "Himachal Pradesh" },
        "kashmir": { country: "India", state: "Jammu and Kashmir" },
        "kerala": { country: "India", state: "Kerala" },
        "north east": { country: "India", states: ["Assam","Meghalaya","Manipur","Mizoram","Nagaland","Tripura","Arunachal Pradesh","Sikkim","West Bengal"] }
    };
    function getDestKey(val){
        const d = (val||"").toLowerCase().trim(); if(!d) return null;
        return VALID_DESTINATIONS.find(k=>k===d) || VALID_DESTINATIONS.find(k=>d.includes(k)) || null;
    }
    function hideSoft(){
        if(softWarning) softWarning.style.display='none';
        if(cityError) cityError.style.display='none';
        if(cityInputGroup) cityInputGroup.classList.remove('has-error');
        if(cityInput){ cityInput.style.boxShadow=''; cityInput.style.borderColor=''; }
    }
    if(softWarning && cityInput){
        const softObs = new MutationObserver(() => {
            if(document.activeElement === cityInput){
                if(softWarning.style.display !== 'none'){
                    softWarning.style.display = 'none';
                }
            }
        });
        softObs.observe(softWarning, { attributes: true, attributeFilter: ['style'] });
    }
    function updateCityData(destValue){
        if(!citySuggestions || !cityInput) return;
        const key = getDestKey(destValue);
        citySuggestions.innerHTML='';
        let ph = "e.g. Enter City";
        if(key && allowedCities[key]){
            ph = "e.g. "+allowedCities[key][0];
            allowedCities[key].forEach(c=>{ const o=document.createElement('option'); o.value=c; citySuggestions.appendChild(o); });
        }
        cityInput.setAttribute('placeholder', ph);
    }
    if(destinationInput){
        destinationInput.addEventListener('input', function(){
            updateCityData(this.value);
            if(cityError) cityError.style.display='none';
            if(softWarning) softWarning.style.display='none';
            if(cityInputGroup) cityInputGroup.classList.remove('has-error');
        });
        destinationInput.addEventListener('change', function(){
            if(cityInput) cityInput.value='';
            updateCityData(this.value);
        });
    }

    // --- City Map Check - ALLOW ONLY REAL CITY NAMES, ALL 195 COUNTRIES, ACCURATE COUNTRY NAME ---
    async function checkCityWithMap(destKey, cityName){
        const city=(cityName||"").trim();
        if(!city || !destKey) return {type:'ok'};
        if(allowedCities[destKey].some(c=>c.toLowerCase()===city.toLowerCase())) return {type:'ok'};
        // ADD ONLY - Singapore is both city + country, so "Singapore" as city in Singapore modal must pass
        if(destKey === "singapore" && city.toLowerCase() === "singapore") return {type:'ok'};
        if(city.length<3) return {type:'block', msg:`Please enter a valid city name in ${destinationInput.value}.`};
        const apis=[
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&addressdetails=1&limit=5`,
            `https://photon.komoot.io/api/?q=${encodeURIComponent(city)}&limit=5`
        ];
        const expected=DEST_TO_LOCATION[destKey];
        const destName=(destinationInput?.value?.trim()||destKey);
        for(let apiUrl of apis){
            try{
                const res=await fetch(apiUrl,{headers:{'Accept':'application/json'}});
                const data=await res.json();
                const list=data.features?data.features.map(f=>f.properties):data;
                if(!list||!list.length) continue;
                // ADD: Country name typed as city -> block as country, never as city
                for(let item of list){
                    const t=(item.type||item.class||"").toLowerCase();
                    const n=((item.display_name||item.name||"").split(',')[0]||"").toLowerCase().trim();
                    if(t==='country' && n===city.toLowerCase()) return {type:'block', msg:`${city} is a country, not a city in ${destName}. Please enter a city in ${destName}.`};
                }
                let found=false, elsewhereCountry=null, elsewhereState=null, real=false, provenWrong=false;
                for(let item of list){
                    const rawName=((item.display_name||item.name||"").split(',')[0]||"").toLowerCase().trim();
                    const q=city.toLowerCase().trim();
                    // ADD: NO FUZZY 3-letter match. Only exact city name or exact start. This kills "fjss = Austria" bug.
                    const isExact = (rawName===q) || rawName.startsWith(q+" ") || rawName.startsWith(q+",") || q.startsWith(rawName+" ");
                    if(!isExact) continue;
                    real=true;
                    const addr=item.address||item;
                    const country=(addr.country||item.country||"").toLowerCase();
                    const state=(addr.state||item.state||"").toLowerCase();
                    const display=((item.display_name||item.name||"")+" "+country+" "+state).toLowerCase();
                    const cm=country===expected.country.toLowerCase()||display.includes(expected.country.toLowerCase());
                    let sm=true;
                    if(expected.state) sm=state===expected.state.toLowerCase()||display.includes(expected.state.toLowerCase());
                    if(expected.states) sm=expected.states.some(s=>state.includes(s.toLowerCase())||display.includes(s.toLowerCase()));
                    if(cm&&sm){ found=true; break; } else if(country){
                        provenWrong=true;
                        if(!elsewhereCountry) elsewhereCountry=addr.country||item.country||country;
                        if(!elsewhereState) elsewhereState=addr.state||item.state||"";
                    }
                }
                if(!real) continue; // try next API, don't guess
                if(found) return {type:'soft'}; // Real city in correct place, even if small - allow
                if(provenWrong){
                    // ADD: Accurate country name only from exact match. Capitalize properly.
                    const niceCountry = elsewhereCountry ? elsewhereCountry.charAt(0).toUpperCase()+elsewhereCountry.slice(1) : 'another country';
                    return {type:'block', msg:`${city} is in ${niceCountry}, not in ${destName}. Please enter a city in ${destName}.`};
                }
                return {type:'soft'};
            }catch(e){ continue; }
        }
        // ADD: No exact match in any API = random letters / not a real city -> generic block, NEVER fake "in Austria"
        return {type:'block', msg:`${city} is not a valid city name. Please enter a valid city in ${destName}.`};
    }

    let cityHasLeft=false;
    if(cityInput){
        cityInput.addEventListener('input', ()=>{ cityHasLeft=false; hideSoft(); });
        cityInput.addEventListener('focus', ()=>{ cityHasLeft=false; if(softWarning) softWarning.style.display='none'; });
        cityInput.addEventListener('blur', async ()=>{
            cityHasLeft=true;
            const k=getDestKey(destinationInput?.value||''); const v=cityInput.value.trim();
            if(!k||!v||v.length<3) return;
            if(allowedCities[k].some(c=>c.toLowerCase()===v.toLowerCase())){ if(softWarning) softWarning.style.display='none'; return; }
            const r=await checkCityWithMap(k,v);
            if(r.type==='soft' && cityHasLeft && document.activeElement!==cityInput){ if(softWarning) softWarning.style.display='block'; }
            else if(softWarning) softWarning.style.display='none';
        });
    }

    // --- Submit - City + Destination STAY on error, nothing cleared ---
    if(quoteForm){
        quoteForm.addEventListener('submit', async (e)=>{
            e.preventDefault(); e.stopImmediatePropagation();
            const keepDest=destinationInput?destinationInput.value:'';
            const keepCity=cityInput?cityInput.value:'';
            const destKey=getDestKey(keepDest);
            const showBlock=(msg)=>{
                if(cityErrorText) cityErrorText.textContent=msg;
                if(cityError) cityError.style.display='flex';
                if(softWarning) softWarning.style.display='none';
                if(cityInputGroup) cityInputGroup.classList.add('has-error');
                if(cityInput){ cityInput.focus(); cityInput.scrollIntoView({behavior:'smooth',block:'center'}); cityInput.style.animation='none'; cityInput.offsetHeight; cityInput.style.animation='shake 0.4s ease'; cityInput.style.boxShadow='0 0 0 3px rgba(231,76,60,0.4), 0 0 20px rgba(231,76,60,0.6)'; cityInput.style.borderColor='#e74c3c'; setTimeout(()=>{cityInput.style.boxShadow='';},2500); }
                if(destinationInput) destinationInput.value=keepDest;
                if(cityInput) cityInput.value=keepCity;
            };
            if(!destKey){ showBlock("We currently do not operate in this destination."); return; }
            const r=await checkCityWithMap(destKey, cityInput?cityInput.value:'');
            if(r.type==='block'){ showBlock(r.msg); return; }
            if(r.type==='soft' && softWarning) softWarning.style.display='block';
            const destination=document.getElementById('destination').value;
            const city=document.getElementById('city').value;
            const rooms=document.getElementById('rooms').value;
            const guests=document.getElementById('guests').value;
            const rating=document.getElementById('rating').value;
            const date=document.getElementById('date').value;
            const nights=document.getElementById('nights').value;
            const msg=`*New Package Inquiry - Travesia*%0A%0A*Destination:* ${destination}%0A*City:* ${city}%0A*Rooms:* ${rooms}%0A*Guests:* ${guests}%0A*Hotel Rating:* ${rating}%0A*Departure Date:* ${formattedDate}%0A*Nights:* ${nights}`;
            window.open(`https://wa.me/919140250722?text=${msg}`,'_blank');
            if(modal) modal.classList.remove('show-modal');
            quoteForm.reset(); hideSoft();
        });
    }

    // --- ADD ONLY BLOCK 2 - City vanishes on error, Error stays ---
    // Watches the error box. When it appears, clears City. Does NOT touch error or Destination.
    if(cityError && cityInput){
        const __errorWatcher = new MutationObserver(()=>{
            if(cityError.style.display === 'flex' || cityError.style.display === 'block'){
                // Clear City after old restore has run, so it stays cleared
                setTimeout(()=>{
                    if(cityInput) cityInput.value = '';
                    // Keep error visible - do not hide it
                    if(cityError) cityError.style.display = 'flex';
                }, 200);
            }
        });
        __errorWatcher.observe(cityError, { attributes: true, attributeFilter: ['style'] });
    }
    // --- END ADD ONLY BLOCK 2 ---

    // --- ADD ONLY BLOCK 3 - Destination NEVER refreshes / empties on error ---
    // Locks Destination while error is showing. If old code wipes it, this brings it back.
    let __lockedDest = '';
    if(destinationInput){
        // Remember Destination on every keystroke + on card click
        destinationInput.addEventListener('input', ()=>{ __lockedDest = destinationInput.value; });
        // Also capture it at submit time
        if(quoteForm){
            quoteForm.addEventListener('submit', ()=>{ __lockedDest = destinationInput.value; }, true);
        }
    }
    if(cityError && destinationInput){
        const __destWatcher = new MutationObserver(()=>{
            // If error is showing and Destination became empty, restore it instantly
            if((cityError.style.display === 'flex' || cityError.style.display === 'block') && !destinationInput.value && __lockedDest){
                destinationInput.value = __lockedDest;
            }
        });
        __destWatcher.observe(cityError, { attributes: true, attributeFilter: ['style'] });
        // Backup: check every 200ms while error is showing - beats any old handler that clears it
        setInterval(()=>{
            if((cityError.style.display === 'flex' || cityError.style.display === 'block') && !destinationInput.value && __lockedDest){
                destinationInput.value = __lockedDest;
            }
        }, 200);
    }
    // --- END ADD ONLY BLOCK 3 ---

    // --- ADD ONLY BLOCK 4 - No false error for numbers / country / symbols, only real cities, all 195 countries ---
    // Runs in capture phase BEFORE old submit, so it can stop the false API guess.
    // Does NOT touch old code. Works for all 12 packages.
    const __COUNTRIES_195 = ["afghanistan","albania","algeria","andorra","angola","antigua and barbuda","argentina","armenia","australia","austria","azerbaijan","bahamas","bahrain","bangladesh","barbados","belarus","belgium","belize","benin","bhutan","bolivia","bosnia and herzegovina","botswana","brazil","brunei","bulgaria","burkina faso","burundi","cambodia","cameroon","canada","cape verde","central african republic","chad","chile","china","colombia","comoros","congo","costa rica","croatia","cuba","cyprus","czech republic","denmark","djibouti","dominica","dominican republic","ecuador","egypt","el salvador","equatorial guinea","eritrea","estonia","eswatini","ethiopia","fiji","finland","france","gabon","gambia","georgia","germany","ghana","greece","grenada","guatemala","guinea","guinea-bissau","guyana","haiti","honduras","hungary","iceland","india","indonesia","iran","iraq","ireland","israel","italy","jamaica","japan","jordan","kazakhstan","kenya","kiribati","kuwait","kyrgyzstan","laos","latvia","lebanon","lesotho","liberia","libya","liechtenstein","lithuania","luxembourg","madagascar","malawi","malaysia","maldives","mali","malta","marshall islands","mauritania","mauritius","mexico","micronesia","moldova","monaco","mongolia","montenegro","morocco","mozambique","myanmar","namibia","nauru","nepal","netherlands","new zealand","nicaragua","niger","nigeria","north korea","north macedonia","norway","oman","pakistan","palau","panama","papua new guinea","paraguay","peru","philippines","poland","portugal","qatar","romania","russia","rwanda","saint kitts and nevis","saint lucia","saint vincent and the grenadines","samoa","san marino","sao tome and principe","saudi arabia","senegal","serbia","seychelles","sierra leone","singapore","slovakia","slovenia","solomon islands","somalia","south africa","south korea","south sudan","spain","sri lanka","sudan","suriname","sweden","switzerland","syria","taiwan","tajikistan","tanzania","thailand","togo","tonga","trinidad and tobago","tunisia","turkey","turkmenistan","tuvalu","uganda","ukraine","united arab emirates","united kingdom","united states","uruguay","uzbekistan","vanuatu","vatican city","venezuela","vietnam","yemen","zambia","zimbabwe"];
    if(quoteForm && cityInput && destinationInput && cityError && cityErrorText){
        document.addEventListener('submit', (ev)=>{
            if(ev.target !== quoteForm) return;
            const destVal = (destinationInput.value || '').trim();
            const cityVal = (cityInput.value || '').trim();
            const cityLow = cityVal.toLowerCase();
            let badMsg = '';
            // 1) Numbers / symbols - NEVER send to API, never fake country error
            if(cityVal && /\d/.test(cityVal)){
                badMsg = `Numbers are not allowed. Please enter a valid city name in ${destVal}.`;
            }
            // 2) Only symbols / no letters at all
            else if(cityVal && !/[a-zA-Z]/.test(cityVal)){
                badMsg = `${cityVal} is not a valid city name. Please enter a valid city in ${destVal}.`;
            }
            // 3) Country name typed as city - accurate, not API guess
            else if(cityVal && __COUNTRIES_195.includes(cityLow)){
                const nice = cityVal.charAt(0).toUpperCase() + cityVal.slice(1);
                badMsg = `${nice} is a country, not a city in ${destVal}. Please enter a city in ${destVal}.`;
            }
            if(!badMsg) return; // Let old code handle real cities / random letters normally
            // Stop old submit + old false API error
            ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
            // Show correct error, same style as old showBlock
            cityErrorText.textContent = badMsg;
            cityError.style.display = 'flex';
            if(softWarning) softWarning.style.display = 'none';
            if(cityInputGroup) cityInputGroup.classList.add('has-error');
            if(cityInput){ cityInput.focus(); cityInput.style.borderColor = '#e74c3c'; }
            // Same rule as Block 2 - City vanishes, Destination + Error stay
            setTimeout(()=>{ if(cityInput) cityInput.value = ''; }, 200);
        }, true); // capture = runs BEFORE old submit
    }
    // --- END ADD ONLY BLOCK 4 ---
});

const viewAllBtn=document.querySelector('.view-all-btn');
if(viewAllBtn) viewAllBtn.addEventListener('click',(e)=>{ e.preventDefault(); document.body.style.transition='opacity 0.4s ease'; document.body.style.opacity='0'; setTimeout(()=>{ window.location.href='packages.html'; },400); });