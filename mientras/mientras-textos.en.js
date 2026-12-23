/* English texts for “Meanwhile”. There is one file like this per language (mientras-textos.<language>.js); they all have the same
   keys and state the same figures, which mientras-check.js verifies. What each block is for is explained in the Spanish file,
   which is the original. British spelling. Mind the numbers written as words: the check counts them as figures. */
const T = {
  lang: 'en',

  ui: {
    'titulo': 'Meanwhile',
    'descripcion': 'What was happening in the rest of the world when Granada fell, when the first pyramid went up or when anyone you like was born: thirteen places side by side, from 3400 BC to today, and a cut that says who was around at the same time.',
    'subtitulo': 'Thirteen places side by side. Put a year under the cut and see who was around at the same time.',
    'escena': 'The drawing: thirteen places, one per row, with their states as bands and their reigns underneath; events are dots, and a line cuts all thirteen at the same year. Everything it shows is also under “Place by place”.',
    'herramientas': 'Tools',
    'cerrar': 'Close',
    'recorrido': 'Guided tour',
    'recorrido.tip': 'Guided tour (r)',
    'recorrido.cerrar': 'Close the tour',
    'anterior': 'Back',
    'siguiente': 'Next',
    'fin': 'Finish',
    'fuera': 'What is left out',
    'fuera.tip': 'What is left out (i)',
    'fuera.titulo': 'What is left out, and where each date comes from',
    'fuera.texto': 'A history of the world in thirteen rows leaves out almost everything. This is what is missing, and how the dates that are here were chosen and checked.',
    'ayuda': 'Help',
    'ayuda.tip': 'Help (?)',

    'cuando': 'What was happening in the world when…',
    'cuando.corto': 'Meanwhile, when…',
    'cuando.pre': 'What was happening in the world when',
    'elige': 'choose an event',
    'suceso.ant': 'Previous event',
    'suceso.sig': 'Next event',
    'buscar.campo': 'An event, a place or a year',
    'buscar.nada': 'Nothing with those words. Try a place (“Japan”) or a year (“1492”, “44 BC”).',
    'a.c.': 'bc bce b beforechrist ac ane',
    'd.c.': 'ad ce a annodomini dc ec',

    'mandos': 'Controls',
    'corte': 'How long the cut lasts',
    'corte.ano': 'One year',
    'corte.vida': 'A lifetime',
    'ficha': 'Details',
    'lista': 'Place by place',
    'lista.corto': 'Places',
    'menos': 'Zoom out',
    'mas': 'Zoom in',
    'todo': 'All of it',
    'vec.tiempo': 'And before written history:',
    'vec.tiempo.n': 'How long ago',
    'pista': 'Drag time along',
    'hoy': 'today',
    'otros': 'Elsewhere',
    'nada': 'Nothing in this drawing',

    'reinado': 'reign',
    'papado': 'pope',
    'ficha.anterior': 'Previous',
    'ficha.siguiente': 'Next',
    'ficha.empieza': 'Begins',
    'ficha.acaba': 'Ends',
    'ficha.fecha': 'Date',
    'ficha.vez': 'At the same time',
    'ficha.corte': 'Cut by how long it lasted',
    'ficha.ano': 'Cut by one year',
    'ficha.tiempo': 'See it in “How long ago”',
    'ficha.otra': 'The date and its source are those of “How long ago”.',
    'fuentes': 'The sources',

    'ayuda.titulo': 'How it works',
    'ayuda.que': 'Each row is a place on today’s map, not a country of the time. The bands are the states that held it; if two overlap, they share the row. Reigns appear underneath as you zoom in. The dots are events, and a stitch joins those that touch two places.',
    'ayuda.color': 'Only the empires with a band in three or more of the thirteen places are coloured, with the same colour in all of them. The rest are grey: colour says “it is the same one”, not “it matters more”.',
    'ayuda.duda': 'An edge that fades is a date on which the sources disagree: it is as wide as the gap between them.',
    'ayuda.arrastrar': 'Drag',
    'ayuda.arrastrar.que': 'move through time',
    'ayuda.rueda': 'Wheel or pinch',
    'ayuda.rueda.que': 'see more or fewer years',
    'ayuda.tocar': 'Tap',
    'ayuda.tocar.que': 'choose a state, a reign or an event; tap again for its details',
    'ayuda.lados': 'one year back or forward (with Shift, ten)',
    'ayuda.altos': 'zoom in or out',
    'ayuda.sucesos': 'previous or next event',
    'ayuda.v': 'cut by one year or by a lifetime',
    'ayuda.bl': 'search; place by place',
    'ayuda.t': 'see all of written history',
    'ayuda.ri': 'tour; what is left out',
    'ayuda.cerrar': 'close, or let go of what is chosen',
    'ayuda.rigor': 'Every date says who gives it and whether the sources agree: it is in the details of each state, reign and event.',
  },

  f: {
    ano: y => y < 0 ? `${-y}\u00a0BC` : String(y),
    tramo: (a, b, antes) => `${antes ? a.replace(/\u00a0BC$/, '') : a}–${b}`,
    deA: (a, b) => `${a} to ${b}`,
    entre: (a, b) => `${a} to ${b}`,
    hace: (n, s) => n === 0 ? 'this year' : n === 1 ? '1 year ago' : `${s} years ago`,
    anos: n => `${n} years`,
    unaVida: n => `a lifetime of ${n} years`,
    dura: (a, b, dif, n) => dif ? `${a} to ${b} years` : n === 0 ? 'less than a year' : n === 1 ? '1 year' : `${b} years`,
    siglo: y => { const s = Math.ceil(Math.abs(y) / 100), r = s % 10, d = s % 100; return `${s}${d > 10 && d < 14 ? 'th' : r === 1 ? 'st' : r === 2 ? 'nd' : r === 3 ? 'rd' : 'th'} century${y < 0 ? '\u00a0BC' : ''}`; },
    paso: (i, n) => `${i} of ${n}`,
    etiqueta: s => { const t = s.replace(/^the /, ''); return t.charAt(0).toUpperCase() + t.slice(1); },
    trato: { papa: s => 'Pope ' + s, era: s => 'the ' + s + ' Emperor', sogun: s => 'the shogun ' + s },
    min: s => s.replace(/^(The|A|An|First)\b/, m => m.toLowerCase()),
    may: s => s.replace(/^(\*?)(.)/, (m, a, b) => a + b.toUpperCase()),
    lista: v => v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + ' and ' + v[v.length - 1],
    lista2: v => v.join('; '),
    yMas: (v, n) => v.join(', ') + (n ? ` and ${n} more` : ''),
    puntos3: s => '…' + s,
    alguien: (quien, en) => quien.includes(en.replace(/^in (the )?/, '')) ? quien : `${quien} ${en}`,
    imperio: (c, y) => c === 'roma' && y > 476 ? 'the Byzantine Empire' : T.imperios[c],

    corte: (ano, cuando, quienes, ca) => `${ca ? 'Around' : 'In'} ${ano}${cuando.length ? `, when ${T.f.lista(cuando)}` : ''}${quienes.length ? `${cuando.length ? ',' : ''} you would have found ${T.f.lista(quienes)}` : ''}.`,
    vez: (ano, quienes, ca) => `${quienes.length ? `${ca ? 'About' : 'Around in'} ${ano}: ${T.f.lista(quienes)}` : `${ca ? 'About' : 'In'} ${ano}`}.`,
    ocupa: (imperio, lugares) => `${T.f.may(imperio)} ${/^\*?the Mongols/.test(imperio) ? 'were' : 'was'} in ${T.f.lista(lugares)}.`,
    cerca: v => `Around that year: ${v.join('; ')}.`,
    suceso: (n, fecha) => `${T.f.min(n)} (${fecha})`,
    elegido: (n, i, z, dura) => `${T.f.may(n)}: ${i} to ${z}, ${dura}.`,
    elegidoBreve: (n, dura) => `${T.f.may(n)}, ${dura}.`,
    vida: (tramo, n) => `${T.f.may(tramo)}, the span of a lifetime of ${n} years.`,
    caben: v => `That took in ${T.f.lista(v.map((x, i) => x.l === 'ita' ? `${x.n} ${x.uno ? 'pope' : 'popes'}` : `${x.n}${i && v.slice(0, i).some(q => q.l !== 'ita') ? '' : x.uno ? ' reign' : ' reigns'} ${x.en}`))}.`,
    entretanto: v => `Meanwhile: ${v.join('; ')}.`,

    aLaVez: v => `${T.f.may(T.f.lista(v))}.`,
    lectura: (fecha, ca) => ca ? `about ${fecha}` : fecha,
    irAlAno: s => `Go to the year ${s}`,
    enAno: s => `In ${s}`,
    cuandoEmpieza: s => `At the same time, when it began (${s})`,
    cuandoAcaba: s => `And when it ended (${s})`,
  },

  lugares: {
    mex: { n: 'Mexico', en: 'in Mexico' },
    and: { n: 'Andes', en: 'in the Andes', s: 'the Andes' },
    sah: { n: 'West Africa', en: 'in West Africa' },
    esp: { n: 'Spain', en: 'in Spain' },
    fra: { n: 'France', en: 'in France' },
    ita: { n: 'Italy', en: 'in Italy' },
    ana: { n: 'Turkey', en: 'in Turkey' },
    egi: { n: 'Egypt', en: 'in Egypt' },
    mes: { n: 'Iraq', en: 'in Iraq' },
    ira: { n: 'Iran', en: 'in Iran' },
    ind: { n: 'India', en: 'in India' },
    chi: { n: 'China', en: 'in China' },
    jap: { n: 'Japan', en: 'in Japan' },
  },

  imperios: { persia: 'the Persian Empire', roma: 'Rome', califato: 'the Caliphate', mongol: 'the Mongols', otoman: 'the Ottoman Empire', hispana: 'the Spanish Monarchy', britan: 'the British Empire' },

  estados: {
    /* Mexico */
    'olmecas': 'the Olmecs', 'teotihuacan': 'Teotihuacan', 'tula': 'Toltecs of Tula|the Toltecs of Tula|Tula', 'valle-de-mexico': 'Cities of the Valley of Mexico|the cities of the Valley of Mexico|Valley of Mexico', 'tenochtitlan': 'Tenochtitlan', 'azteca': 'the Aztec Empire', 'nueva-espana': 'New Spain', 'mexico': 'Mexico',
    /* the Andes */
    'chavin': 'Chavín|the Chavín culture', 'paracas': 'Paracas|the Paracas culture', 'moche': 'Moche|the Moche culture', 'nazca': 'Nazca|the Nazca culture', 'wari': 'the Wari', 'tiwanaku': 'Tiwanaku', 'cuzco': 'Chiefdom of Cusco|the chiefdom of Cusco|Cusco', 'chimu': 'Chimú kingdom|the Chimú kingdom|Chimú', 'inca': 'the Inca Empire', 'peru-virreinato': 'the Viceroyalty of Peru', 'peru': 'Peru',
    /* West Africa */
    'yenne': 'Djenné-Djeno|the city of Djenné-Djeno|Djenné', 'ghana': 'Ghana Empire|the Ghana Empire|Ghana', 'mali': 'Mali Empire|the Mali Empire|Mali', 'songhai': 'Songhai Empire|the Songhai Empire|Songhai', 'pachas': 'Pashas of Timbuktu|the pashas of Timbuktu|Pashas', 'segu': 'Kingdom of Segu|the kingdom of Segu|Segu', 'tukulor': 'Toucouleur Empire|the Toucouleur Empire|Toucouleur', 'mali-frances': 'French Sudan', 'mali-republica': 'Mali',
    /* Spain */
    'tartessos': 'Tartessos', 'iberos': 'the Iberians', 'hispania': 'Roman Hispania|Roman Hispania|Rome', 'visigodos': 'the Visigoths', 'al-andalus-califal': 'Al-Andalus, under the Caliphate|al-Andalus, a province of the Caliphate|Caliphate', 'cordoba': 'Emirate and Caliphate of Córdoba|Umayyad Córdoba|Córdoba', 'taifas': 'Taifa kingdoms|the taifa kingdoms|Taifas', 'almoravides': 'the Almoravids', 'almohades': 'the Almohads', 'granada': 'Kingdom of Granada|the kingdom of Granada|Granada',
    'asturias': 'Kingdom of Asturias and León|the kingdom of Asturias and León|León', 'castilla': 'León and Castile|the kingdoms of León and Castile|Castile', 'aragon': 'Crown of Aragon|the Crown of Aragon|Aragon', 'reyes-catolicos': 'Castile and Aragon, together|the united crowns of Castile and Aragon|Union', 'austrias': 'Habsburg Spain|Habsburg Spain|Habsburgs', 'borbones-espana': 'Bourbon Spain|Bourbon Spain|Bourbons', 'sexenio': 'Democratic Sexennium|the Democratic Sexennium|Sexennium', 'restauracion-espana': 'Restoration|Restoration Spain', 'republica-espana': 'Second Republic|the Second Republic|2nd Republic', 'franquismo': 'Franco’s dictatorship|Franco’s dictatorship|Franco', 'democracia': 'Democracy|today’s democracy',
    /* France */
    'hallstatt': 'Hallstatt culture|the Hallstatt culture|Hallstatt', 'galos': 'the Gauls', 'galia': 'Roman Gaul|Roman Gaul|Rome', 'merovingios': 'the Merovingians', 'carolingios': 'the Carolingians', 'capetos': 'the Capetians', 'valois': 'the Valois', 'borbones-francia': 'the Bourbons', 'revolucion-y-napoleon': 'Revolution and Napoleon|the Revolution and Napoleon|Revolution', 'restauracion-francia': 'Restoration|the Restoration', 'orleans': 'July Monarchy|the July Monarchy|July', 'republica2': 'Second Republic|the Second Republic|2nd Republic', 'imperio2': 'Second Empire|the Second Empire|2nd Empire', 'republica3': 'Third Republic|the Third Republic|3rd Republic', 'vichy': 'Vichy|Vichy France', 'republica4': 'Provisional government and Fourth Republic|the Fourth Republic|4th Republic', 'republica5': 'Fifth Republic|the Fifth Republic|5th Republic',
    /* Italy */
    'villanova': 'Villanovan culture|the Villanovan culture|Villanovan', 'etruscos': 'the Etruscans', 'roma-republica': 'Roman Republic|the Roman Republic|Rome', 'roma-imperio': 'Roman Empire|the Roman Empire|Rome', 'odoacro': 'Kingdom of Odoacer|the kingdom of Odoacer|Odoacer', 'ostrogodos': 'the Ostrogoths', 'italia-bizantina': 'Byzantine Italy|Byzantine Italy|Byzantium', 'lombardos': 'the Lombards', 'italia-carolingia': 'the Carolingians', 'sacro-imperio': 'Holy Roman Empire|the Holy Roman Empire|Holy Empire', 'ciudades-italia': 'Republics and duchies of the north|the republics and duchies of the north|North', 'estados-pontificios': 'Papal States|the Papal States|Papal', 'sicilia': 'Sicily and Naples|the kingdoms of Sicily and Naples|Sicily', 'italia-espanola': 'Spanish Italy', 'italia-napoleon': 'Napoleon’s Italy|Napoleon’s Italy|Napoleon', 'restauracion-italia': 'Restoration|Restoration Italy', 'reino-de-italia': 'Kingdom of Italy|the kingdom of Italy', 'italia': 'Italy',
    /* Turkey */
    'hititas': 'the Hittites', 'frigia': 'Phrygia', 'lidia': 'Lydia', 'ana-persa': 'Persian Empire|the Persian Empire|Persia', 'ana-helenisticos': 'Hellenistic kingdoms|the Hellenistic kingdoms|Hellenistic', 'ana-roma': 'Roman Empire|the Roman Empire|Rome', 'bizancio': 'Byzantine Empire|the Byzantine Empire|Byzantium', 'rum': 'Sultanate of Rum|the Sultanate of Rum|Rum', 'otomano': 'Ottoman Empire|the Ottoman Empire|Ottomans', 'turquia': 'Turkey',
    /* Egypt */
    'primeras-dinastias': 'First dynasties|the first dynasties', 'egi-antiguo': 'Old Kingdom|the Old Kingdom', 'intermedio1': 'First Intermediate Period|the First Intermediate Period|Intermediate', 'egi-medio': 'Middle Kingdom|the Middle Kingdom', 'intermedio2': 'Second Intermediate Period|the Second Intermediate Period|Intermediate', 'egi-nuevo': 'New Kingdom|the New Kingdom', 'intermedio3': 'Third Intermediate Period|the Third Intermediate Period|Intermediate', 'egi-tardio': 'Late Period|the Late Period', 'egi-persa': 'Persian Empire|the Persian Empire|Persia', 'ultimas-dinastias': 'Last dynasties|the last dynasties', 'egi-persa2': 'Persian Empire|the Persian Empire|Persia', 'ptolomeos': 'the Ptolemies', 'egi-roma': 'Roman Empire|the Roman Empire|Rome', 'egi-bizancio': 'Byzantine Empire|the Byzantine Empire|Byzantium', 'egi-califato': 'Caliphate|the Caliphate', 'tulunies': 'the Tulunids', 'egi-califato2': 'Caliphate|the Caliphate', 'ijshidies': 'the Ikhshidids', 'fatimies': 'the Fatimids', 'ayubies': 'the Ayyubids', 'mamelucos': 'the Mamluks', 'egi-otomano': 'Ottoman Empire|the Ottoman Empire|Ottomans', 'dinastia-de-mehmet-ali': 'Dynasty of Mehmed Ali|the dynasty of Mehmed Ali|Mehmed Ali', 'egi-britanico': 'British occupation|the British occupation|British', 'egipto': 'Egypt',
    /* Iraq */
    'uruk': 'Uruk', 'yemdet-nasr': 'Jemdet Nasr|the Jemdet Nasr culture', 'sumerias': 'Sumerian cities|the Sumerian cities|Sumer', 'acad': 'Akkadian Empire|the Akkadian Empire|Akkad', 'ur3': 'Third Dynasty of Ur|the Third Dynasty of Ur|Ur', 'babilonia': 'Babylon and other Amorite kingdoms|the Amorite kingdoms, with Babylon|Babylon', 'casitas': 'the Kassites', 'asiria': 'Assyrian Empire|the Assyrian Empire|Assyria', 'neobabilonico': 'Neo-Babylonian Empire|the Neo-Babylonian Empire|Babylon', 'mes-persa': 'Persian Empire|the Persian Empire|Persia', 'mes-seleucidas': 'the Seleucids', 'mes-partos': 'the Parthians', 'mes-sasanidas': 'the Sasanians', 'mes-califato': 'Caliphate|the Caliphate', 'mes-mongoles': 'the Mongols', 'yalayeries': 'the Jalayirids', 'mes-qara': 'the Qara Qoyunlu', 'mes-aq': 'the Aq Qoyunlu', 'mes-safavidas': 'the Safavids', 'mes-otomano': 'Ottoman Empire|the Ottoman Empire|Ottomans', 'mes-safavidas2': 'the Safavids', 'mes-otomano2': 'Ottoman Empire|the Ottoman Empire|Ottomans', 'mes-britanico': 'British Mandate|the British Mandate|Mandate', 'irak': 'Iraq',
    /* Iran */
    'elam': 'Elam', 'medos': 'the Medes', 'aquemenidas': 'Persian Empire|the Persian Empire|Persia', 'ira-seleucidas': 'the Seleucids', 'partos': 'the Parthians', 'sasanidas': 'the Sasanians', 'ira-califato': 'Caliphate|the Caliphate', 'dinastias-iranias': 'Iranian dynasties|the Iranian dynasties', 'selyucidas': 'the Seljuks', 'corasmios': 'Khwarazm-Shahs|the Khwarazm-Shahs|Khwarazm', 'ira-mongoles': 'the Mongols', 'timuridas': 'the Timurids', 'ira-qara': 'the Qara Qoyunlu', 'ira-aq': 'the Aq Qoyunlu', 'safavidas': 'the Safavids', 'afsaries-y-zand': 'Afsharids and Zands|the Afsharids and the Zands|Afsharids', 'kayar': 'the Qajars', 'pahlavi': 'the Pahlavis', 'republica-islamica': 'Islamic Republic|the Islamic Republic',
    /* India */
    'indo': 'Indus civilisation|the Indus civilisation|Indus', 'vedico': 'Vedic India|Vedic India|Vedic', 'ganges': 'Cities of the Ganges|the cities of the Ganges|Ganges', 'maurya': 'Maurya Empire|the Maurya Empire|Maurya', 'kushan': 'Kushans and other kingdoms|the Kushans and other kingdoms|Kushans', 'gupta': 'Gupta Empire|the Gupta Empire|Gupta', 'harsha': 'Empire of Harsha|the empire of Harsha|Harsha', 'pratihara': 'the Pratiharas', 'rajputas': 'Rajput kingdoms|the Rajput kingdoms|Rajputs', 'delhi': 'Delhi Sultanate|the Delhi Sultanate|Delhi', 'vijayanagar': 'Vijayanagara|the Vijayanagara Empire', 'mogol': 'Mughal Empire|the Mughal Empire|Mughals', 'compania': 'British East India Company|the British East India Company|Company', 'raj': 'British Raj|the British Raj|Raj', 'india': 'India',
    /* China */
    'xia': 'Xia|the Xia dynasty', 'shang': 'Shang|the Shang dynasty', 'zhou-occidental': 'Western Zhou|the Western Zhou|Zhou', 'primaveras-y-otonos': 'Spring and Autumn|the Spring and Autumn period|Zhou', 'combatientes': 'Warring States|the Warring States', 'qin': 'Qin|the Qin dynasty', 'han': 'Han|the Han dynasty', 'tres-reinos': 'Three Kingdoms|the Three Kingdoms', 'jin': 'Jin, Northern and Southern dynasties|the Jin, Northern and Southern dynasties|Jin', 'sui': 'Sui|the Sui dynasty', 'tang': 'Tang|the Tang dynasty', 'cinco-dinastias': 'Five Dynasties|the Five Dynasties', 'liao': 'Liao|the Liao dynasty', 'jin-yurchen': 'Jurchen Jin|the Jin dynasty of the Jurchens|Jin', 'song': 'Song|the Song dynasty', 'yuan': 'Yuan, of the Mongols|the Yuan dynasty, of the Mongols|Yuan', 'ming': 'Ming|the Ming dynasty', 'qing': 'Qing|the Qing dynasty', 'republica-china': 'Republic of China|the Republic of China|Republic', 'china-popular': 'People’s Republic of China|the People’s Republic of China|PRC',
    /* Japan */
    'jomon': 'Jōmon|the Jōmon culture', 'yayoi': 'Yayoi|the Yayoi culture', 'kofun': 'Kofun|the Kofun period', 'asuka': 'Asuka|the Asuka period', 'nara': 'Nara|the Nara period', 'heian': 'Heian|the Heian period', 'kamakura': 'Kamakura|the Kamakura shogunate', 'muromachi': 'Muromachi, Ashikaga shogunate|the Ashikaga shogunate|Muromachi', 'momoyama': 'Momoyama|the Momoyama period', 'edo': 'Edo, Tokugawa shogunate|the Tokugawa shogunate|Edo', 'meiji': 'Meiji|the Meiji era', 'taisho': 'Taishō|the Taishō era', 'showa': 'Shōwa|the Shōwa era', 'heisei': 'Heisei|the Heisei era', 'reiwa': 'Reiwa|the Reiwa era',
  },

  reinos: {
    'acamapichtli': 'Acamapichtli', 'huitzilihuitl': 'Huitzilihuitl', 'chimalpopoca': 'Chimalpopoca', 'itzcoatl': 'Itzcoatl', 'moctezuma1': 'Moctezuma I', 'axayacatl': 'Axayacatl', 'tizoc': 'Tizoc', 'ahuitzotl': 'Ahuitzotl', 'moctezuma2': 'Moctezuma II', 'cuauhtemoc': 'Cuauhtemoc',
    'pachacutec': 'Pachacuti', 'tupac-yupanqui': 'Topa Inca Yupanqui', 'huayna-capac': 'Huayna Capac', 'huascar-y-atahualpa': 'Huascar and Atahualpa',
    'sundiata': 'Sundiata Keita', 'mansa-musa': 'Mansa Musa', 'sonni-ali': 'Sonni Ali', 'askia-mohamed': 'Askia Muhammad', 'askia-musa': 'Askia Musa', 'askia-benkan': 'Askia Benkan', 'askia-ismail': 'Askia Ismail', 'askia-ishaq1': 'Askia Ishaq I', 'askia-daud': 'Askia Daoud', 'askia-hach': 'Askia al-Hajj', 'askia-bana': 'Askia Bana', 'askia-ishaq2': 'Askia Ishaq II',
    'biton': 'Biton Coulibaly', 'ngolo': 'Ngolo Diarra', 'monzon': 'Monzon Diarra', 'da-monzon': 'Da Monzon',
    'juan2': 'John II', 'enrique4': 'Henry IV', 'isabel-y-fernando': 'Ferdinand and Isabella', 'juana': 'Joanna I', 'carlos1': 'Charles I', 'felipe2': 'Philip II', 'felipe3': 'Philip III', 'felipe4': 'Philip IV', 'carlos2': 'Charles II', 'felipe5': 'Philip V', 'fernando6': 'Ferdinand VI', 'carlos3': 'Charles III', 'carlos4': 'Charles IV', 'jose1': 'Joseph I Bonaparte', 'fernando7': 'Ferdinand VII', 'isabel2': 'Isabella II', 'amadeo': 'Amadeo I', 'alfonso12': 'Alfonso XII', 'alfonso13': 'Alfonso XIII', 'juan-carlos1': 'Juan Carlos I', 'felipe6': 'Felipe VI',
    'carlos6': 'Charles VI', 'carlos7': 'Charles VII', 'luis11': 'Louis XI', 'carlos8': 'Charles VIII', 'luis12': 'Louis XII', 'francisco1': 'Francis I', 'enrique2': 'Henry II', 'francisco2': 'Francis II', 'carlos9': 'Charles IX', 'enrique3': 'Henry III', 'enrique4-francia': 'Henry IV', 'luis13': 'Louis XIII', 'luis14': 'Louis XIV', 'luis15': 'Louis XV', 'luis16': 'Louis XVI', 'convencion': 'the Convention', 'directorio': 'the Directory', 'napoleon': 'Napoleon', 'luis18': 'Louis XVIII', 'carlos10': 'Charles X', 'luis-felipe': 'Louis-Philippe', 'napoleon3': 'Napoleon III',
    'augusto': 'Augustus', 'tiberio': 'Tiberius', 'neron': 'Nero', 'vespasiano': 'Vespasian', 'trajano': 'Trajan', 'adriano': 'Hadrian', 'marco-aurelio': 'Marcus Aurelius', 'septimio-severo': 'Septimius Severus', 'diocleciano': 'Diocletian', 'constantino': 'Constantine', 'teodosio1': 'Theodosius I',
    'bonifacio9': 'Boniface IX', 'inocencio7': 'Innocent VII', 'gregorio12': 'Gregory XII', 'martin5': 'Martin V', 'eugenio4': 'Eugene IV', 'nicolas5': 'Nicholas V', 'calixto3': 'Callixtus III', 'pio2': 'Pius II', 'pablo2': 'Paul II', 'sixto4': 'Sixtus IV', 'inocencio8': 'Innocent VIII', 'alejandro6': 'Alexander VI', 'pio3': 'Pius III', 'julio2': 'Julius II', 'leon10': 'Leo X', 'adriano6': 'Adrian VI', 'clemente7': 'Clement VII', 'pablo3': 'Paul III', 'julio3': 'Julius III', 'marcelo2': 'Marcellus II', 'pablo4': 'Paul IV', 'pio4': 'Pius IV', 'pio5': 'Pius V', 'gregorio13': 'Gregory XIII', 'sixto5': 'Sixtus V', 'urbano7': 'Urban VII', 'gregorio14': 'Gregory XIV', 'inocencio9': 'Innocent IX', 'clemente8': 'Clement VIII', 'leon11': 'Leo XI', 'pablo5': 'Paul V', 'gregorio15': 'Gregory XV', 'urbano8': 'Urban VIII', 'inocencio10': 'Innocent X', 'alejandro7': 'Alexander VII', 'clemente9': 'Clement IX', 'clemente10': 'Clement X', 'inocencio11': 'Innocent XI', 'alejandro8': 'Alexander VIII', 'inocencio12': 'Innocent XII', 'clemente11': 'Clement XI', 'inocencio13': 'Innocent XIII', 'benedicto13': 'Benedict XIII', 'clemente12': 'Clement XII', 'benedicto14': 'Benedict XIV', 'clemente13': 'Clement XIII', 'clemente14': 'Clement XIV', 'pio6': 'Pius VI', 'pio7': 'Pius VII', 'leon12': 'Leo XII', 'pio8': 'Pius VIII', 'gregorio16': 'Gregory XVI', 'pio9': 'Pius IX',
    'justiniano': 'Justinian', 'basilio2': 'Basil II', 'bayaceto1': 'Bayezid I', 'mehmed1': 'Mehmed I', 'murad2': 'Murad II', 'mehmed2a': 'Mehmed II', 'murad2b': 'Murad II', 'mehmed2': 'Mehmed II', 'bayaceto2': 'Bayezid II', 'selim1': 'Selim I', 'soliman': 'Suleiman I', 'selim2': 'Selim II', 'murad3': 'Murad III', 'mehmed3': 'Mehmed III', 'ahmed1': 'Ahmed I', 'mustafa1': 'Mustafa I', 'osman2': 'Osman II', 'mustafa1b': 'Mustafa I', 'murad4': 'Murad IV', 'ibrahim': 'Ibrahim I', 'mehmed4': 'Mehmed IV', 'soliman2': 'Suleiman II', 'ahmed2': 'Ahmed II', 'mustafa2': 'Mustafa II', 'ahmed3': 'Ahmed III', 'mahmud1': 'Mahmud I', 'osman3': 'Osman III', 'mustafa3': 'Mustafa III', 'abdulhamid1': 'Abdulhamid I', 'selim3': 'Selim III', 'mustafa4': 'Mustafa IV', 'mahmud2': 'Mahmud II', 'abdulmecid1': 'Abdulmejid I', 'abdulaziz': 'Abdulaziz', 'murad5': 'Murad V', 'abdulhamid2': 'Abdulhamid II', 'mehmed5': 'Mehmed V', 'mehmed6': 'Mehmed VI',
    'zoser': 'Djoser', 'keops': 'Khufu', 'hatshepsut': 'Hatshepsut', 'tutmosis3': 'Thutmose III', 'akenaton': 'Akhenaten', 'tutankamon': 'Tutankhamun', 'ramses2': 'Ramesses II', 'cleopatra7': 'Cleopatra VII', 'saladino': 'Saladin', 'baybars': 'Baybars', 'qalawun': 'Qalawun', 'nasir-muhammad': 'al-Nasir Muhammad', 'barquq': 'Barquq', 'faraj': 'Faraj', 'shaykh': 'al-Muayyad Shaykh', 'barsbay': 'Barsbay', 'jaqmaq': 'Jaqmaq', 'inal': 'Inal', 'jushqadam': 'Khushqadam', 'qaitbay': 'Qaitbay', 'qansuh': 'Qansuh al-Ghuri', 'mehmet-ali': 'Mehmed Ali',
    'sargon': 'Sargon', 'hammurabi': 'Hammurabi', 'asurnasirpal2': 'Ashurnasirpal II', 'asurbanipal': 'Ashurbanipal', 'nabucodonosor2': 'Nebuchadnezzar II', 'al-mansur': 'al-Mansur', 'harun': 'Harun al-Rashid', 'ahmad-yalayir': 'Ahmad Jalayir',
    'ciro': 'Cyrus II', 'dario1': 'Darius I', 'jerjes': 'Xerxes I', 'timur': 'Timur', 'shahruj': 'Shah Rukh', 'qara-yusuf': 'Qara Yusuf', 'iskandar': 'Iskandar', 'jahan-shah': 'Jahan Shah', 'uzun-hasan': 'Uzun Hasan', 'yaqub': 'Yaqub', 'ismail1': 'Ismail I', 'tahmasp1': 'Tahmasp I', 'ismail2': 'Ismail II', 'jodabande': 'Muhammad Khodabanda', 'abas1': 'Abbas I', 'safi1': 'Safi I', 'abas2': 'Abbas II', 'soleiman1': 'Suleiman I', 'husein': 'Husayn I', 'tahmasp2': 'Tahmasp II', 'abas3': 'Abbas III', 'nader': 'Nader Shah', 'karim-jan': 'Karim Khan', 'ali-murad': 'Ali Murad', 'yafar': 'Jafar Khan', 'lotf-ali': 'Lotf Ali', 'aga-mohamed': 'Agha Mohammad', 'fath-ali': 'Fath Ali', 'mohamed-kayar': 'Mohammad Shah', 'nasereddin': 'Naser al-Din', 'mozafareddin': 'Mozaffar al-Din', 'mohamed-ali-kayar': 'Mohammad Ali', 'ahmad-kayar': 'Ahmad Shah',
    'asoka': 'Ashoka', 'harshavardhana': 'Harsha', 'mahmud-tughluq': 'Mahmud Tughluq', 'jizr-jan': 'Khizr Khan', 'mubarak': 'Mubarak Shah', 'muhammad-sayyid': 'Muhammad Shah', 'alam-shah': 'Alam Shah', 'bahlul': 'Bahlul Lodi', 'sikandar': 'Sikandar Lodi', 'ibrahim-lodi': 'Ibrahim Lodi', 'babur': 'Babur', 'humayun': 'Humayun', 'sher-shah': 'Sher Shah', 'islam-shah': 'Islam Shah', 'humayun2': 'Humayun', 'akbar': 'Akbar', 'jahangir': 'Jahangir', 'shah-jahan': 'Shah Jahan', 'aurangzeb': 'Aurangzeb', 'bahadur1': 'Bahadur Shah I', 'jahandar': 'Jahandar Shah', 'farrujsiyar': 'Farrukhsiyar', 'muhammad-shah': 'Muhammad Shah', 'ahmad-shah': 'Ahmad Shah', 'alamgir2': 'Alamgir II', 'shah-alam2': 'Shah Alam II', 'akbar2': 'Akbar II', 'bahadur2': 'Bahadur Shah II',
    'qin-shi-huang': 'Qin Shi Huang', 'wudi': 'Wudi|Emperor Wu', 'taizong': 'Taizong|Emperor Taizong', 'wu-zetian': 'Wu Zetian|the empress Wu Zetian', 'xuanzong': 'Xuanzong|Emperor Xuanzong', 'kublai': 'Kublai Khan',
    'hongwu': 'Hongwu', 'jianwen': 'Jianwen', 'yongle': 'Yongle', 'hongxi': 'Hongxi', 'xuande': 'Xuande', 'zhengtong': 'Zhengtong', 'jingtai': 'Jingtai', 'tianshun': 'Tianshun', 'chenghua': 'Chenghua', 'hongzhi': 'Hongzhi', 'zhengde': 'Zhengde', 'jiajing': 'Jiajing', 'longqing': 'Longqing', 'wanli': 'Wanli', 'taichang': 'Taichang', 'tianqi': 'Tianqi', 'chongzhen': 'Chongzhen',
    'shunzhi': 'Shunzhi', 'kangxi': 'Kangxi', 'yongzheng': 'Yongzheng', 'qianlong': 'Qianlong', 'jiaqing': 'Jiaqing', 'daoguang': 'Daoguang', 'xianfeng': 'Xianfeng', 'tongzhi': 'Tongzhi', 'guangxu': 'Guangxu', 'puyi': 'Puyi|Emperor Puyi',
    'yoshimitsu': 'Yoshimitsu', 'yoshimochi': 'Yoshimochi', 'yoshikazu': 'Yoshikazu', 'yoshinori': 'Yoshinori', 'yoshikatsu': 'Yoshikatsu', 'yoshimasa': 'Yoshimasa', 'yoshihisa': 'Yoshihisa', 'yoshitane': 'Yoshitane', 'yoshizumi': 'Yoshizumi', 'yoshitane2': 'Yoshitane', 'yoshiharu': 'Yoshiharu', 'yoshiteru': 'Yoshiteru', 'yoshiaki': 'Yoshiaki', 'nobunaga': 'Oda Nobunaga', 'hideyoshi': 'Toyotomi Hideyoshi',
    'ieyasu': 'Ieyasu', 'hidetada': 'Hidetada', 'iemitsu': 'Iemitsu', 'ietsuna': 'Ietsuna', 'tsunayoshi': 'Tsunayoshi', 'ienobu': 'Ienobu', 'ietsugu': 'Ietsugu', 'yoshimune': 'Yoshimune', 'ieshige': 'Ieshige', 'ieharu': 'Ieharu', 'ienari': 'Ienari', 'ieyoshi': 'Ieyoshi', 'iesada': 'Iesada', 'iemochi': 'Iemochi', 'yoshinobu': 'Yoshinobu',
  },

  hitos: {
    /* those of “How long ago”: only how they follow “What was happening in the world when…” */
    'escritura': { c: 'writing was invented' }, 'piramide': { c: 'the first pyramid went up' }, 'mamut': { c: 'the last mammoths died' }, 'eratostenes': { c: 'Eratosthenes measured the Earth' }, 'imprenta': { c: 'Gutenberg printed his Bible' }, 'america': { c: 'Columbus reached America' },
    'copernico': { c: 'Copernicus put the Sun at the centre' }, 'galileo': { c: 'Galileo published what he saw through his telescope' }, 'principia': { c: 'Newton published the “Principia”' }, 'vapor': { c: 'Watt patented his engine' }, 'vacuna': { c: 'Jenner tried the first vaccine' }, 'origen': { c: 'Darwin published “On the Origin of Species”' },
    'tabla': { c: 'Mendeleev put the elements in order' }, 'vuelo': { c: 'the Wright brothers flew' }, 'relatividad': { c: 'Einstein finished general relativity' }, 'penicilina': { c: 'Fleming discovered penicillin' }, 'trinity': { c: 'the first nuclear bomb went off' }, 'adn': { c: 'the double helix of DNA was published' },
    'sputnik': { c: 'Sputnik took off' }, 'luna69': { c: 'people set foot on the Moon' }, 'web': { c: 'the web was proposed' }, 'genoma': { c: 'the human genome was completed' }, 'ondasg': { c: 'gravitational waves were detected' }, 'agujero': { c: 'the first image of a black hole was seen' },

    /* Mexico */
    'olmecas-empiezan': { n: 'The Olmecs begin' }, 'olmecas-acaban': { n: 'The Olmecs end' }, 'teotihuacan-crece': { n: 'Teotihuacan grows' }, 'teotihuacan-cae': { n: 'Teotihuacan falls' }, 'tula-crece': { n: 'Tula grows' }, 'tula-cae': { n: 'Tula falls' },
    'tenochtitlan-se-funda': { n: 'Tenochtitlan is founded', c: 'Tenochtitlan was founded', q: 'The usual date is 1325. The Larousse adds that it may have been 1345.' },
    'triple-alianza': { n: 'The Aztec Empire begins', c: 'the Aztec Empire began', d: 'It is the year of the Triple Alliance of Tenochtitlan, Texcoco and Tlacopan.' },
    'templo-mayor': { n: 'The Templo Mayor is consecrated', c: 'the Templo Mayor of Tenochtitlan was consecrated' }, 'tenochtitlan-cae': { n: 'Tenochtitlan falls', c: 'Tenochtitlan fell' }, 'mexico-independiente': { n: 'Mexico becomes independent', c: 'Mexico became independent' },
    /* the Andes */
    'chavin-empieza': { n: 'The Chavín culture begins' }, 'chavin-acaba': { n: 'The Chavín culture ends' }, 'paracas-empieza': { n: 'The Paracas culture begins' }, 'paracas-acaba': { n: 'The Paracas culture ends' }, 'moche-empieza': { n: 'The Moche culture begins' }, 'moche-acaba': { n: 'The Moche culture ends' }, 'nazca-empieza': { n: 'The Nazca culture begins' }, 'nazca-acaba': { n: 'The Nazca culture ends' },
    'wari-empieza': { n: 'The Wari spread' }, 'wari-acaba': { n: 'The Wari end' }, 'tiwanaku-empieza': { n: 'Tiwanaku grows' }, 'tiwanaku-acaba': { n: 'Tiwanaku ends' }, 'cuzco-se-funda': { n: 'The Incas settle in Cusco' }, 'chimu-empieza': { n: 'The Chimú kingdom begins' }, 'chimu-cae': { n: 'The Incas conquer the Chimú kingdom' },
    'incas-se-expanden': { n: 'The Inca Empire begins', c: 'the Inca Empire began', q: 'The year 1438 comes from a 16th-century chronicle. Radiocarbon points to a few decades earlier.' },
    'atahualpa-preso': { n: 'Pizarro captures Atahualpa', c: 'Pizarro captured Atahualpa' }, 'cuzco-cae': { n: 'The Spaniards enter Cusco' }, 'peru-independiente': { n: 'Peru becomes independent', c: 'Peru became independent', q: 'It was proclaimed in 1821; the war ended in 1824, at Ayacucho.' },
    'machu-picchu': { n: 'Machu Picchu', c: 'Machu Picchu was being built', q: 'It was thought to be the work of Pachacuti, who reigned from 1438. Radiocarbon says it was already in use in 1420.' }, 'lima': { n: 'Lima is founded', c: 'Lima was founded' }, 'potosi': { n: 'The silver of Potosí', c: 'silver began to come out of Potosí' },
    /* West Africa */
    'yenne-empieza': { n: 'Djenné-Djeno is settled' }, 'yenne-acaba': { n: 'Djenné-Djeno is abandoned' }, 'ghana-empieza': { n: 'The Ghana Empire begins' }, 'ghana-cae': { n: 'The Almoravids take the capital of Ghana' }, 'mali-empieza': { n: 'The Mali Empire begins', c: 'the Mali Empire began' }, 'mali-acaba': { n: 'The Mali Empire ends', q: 'It lost its lands little by little, and each source puts the end somewhere else.' },
    'songhai-empieza': { n: 'The Songhai Empire begins' }, 'tondibi': { n: 'Morocco wins at Tondibi', c: 'Morocco beat the Songhai at Tondibi' }, 'pachas-acaban': { n: 'The pashas of Timbuktu end' }, 'segu-empieza': { n: 'The kingdom of Segu begins' }, 'segu-cae': { n: 'Segu falls' }, 'franceses-en-mali': { n: 'France conquers the western Sudan' }, 'mali-independiente': { n: 'Mali becomes independent', c: 'Mali became independent' },
    'mansa-musa-en-el-cairo': { n: 'Mansa Musa passes through Cairo', c: 'Mansa Musa passed through Cairo' },
    /* Spain */
    'tartessos-empieza': { n: 'Tartessos begins' }, 'tartessos-acaba': { n: 'Tartessos ends' }, 'iberos-empiezan': { n: 'The Iberians begin' }, 'roma-en-hispania': { n: 'Rome conquers Hispania', d: 'From the first campaign to the last there were two centuries: the band fades all along the conquest.' }, 'barbaros-en-hispania': { n: 'Suebi, Vandals and Alans enter Hispania' },
    'arabes-en-hispania': { n: 'The Muslims enter Hispania', c: 'the Muslims entered Hispania' }, 'emirato-de-cordoba': { n: 'The Emirate of Córdoba begins' }, 'califato-de-cordoba': { n: 'Abd al-Rahman III proclaims himself caliph', c: 'Abd al-Rahman III proclaimed himself caliph in Córdoba' }, 'cordoba-se-deshace': { n: 'The Caliphate of Córdoba ends' }, 'almoravides-en-hispania': { n: 'The Almoravids take al-Andalus' }, 'almohades-en-hispania': { n: 'The Almohads take al-Andalus' }, 'almohades-acaban': { n: 'The Almohads lose al-Andalus' },
    'granada-empieza': { n: 'The kingdom of Granada begins' }, 'covadonga': { n: 'The kingdom of Asturias begins' }, 'leon-y-castilla': { n: 'León and Castile unite' }, 'aragon-y-cataluna': { n: 'Aragon and Catalonia unite' }, 'castilla-y-aragon': { n: 'Castile and Aragon, under the same monarchs' }, 'granada-cae': { n: 'Granada falls', c: 'Granada fell' }, 'carlos-en-espana': { n: 'Charles I begins to reign' }, 'borbones-en-espana': { n: 'Charles II dies and the Bourbons arrive' }, 'gloriosa': { n: 'The Revolution of 1868' }, 'restauracion-espanola': { n: 'The Bourbons return' },
    'segunda-republica': { n: 'The Second Spanish Republic', c: 'the Second Spanish Republic was proclaimed' }, 'acaba-la-guerra-civil': { n: 'The civil war ends' }, 'muere-franco': { n: 'Franco dies', c: 'Franco died' },
    'navas': { n: 'Las Navas de Tolosa', c: 'the battle of Las Navas de Tolosa was fought' }, 'elcano': { n: 'Elcano completes the voyage round the world', c: 'Elcano completed the voyage round the world' }, 'armada': { n: 'The Armada against England', c: 'the Armada sailed against England' }, 'quijote': { n: '“Don Quixote” is published', c: '“Don Quixote” was published', d: 'It is the year of the first part; the second came out in 1615.' }, 'meninas': { n: 'Velázquez paints “Las Meninas”', c: 'Velázquez painted “Las Meninas”' }, 'dos-de-mayo': { n: 'The rising of the 2nd of May', c: 'Madrid rose against the French' }, 'cuba': { n: 'Spain loses Cuba and the Philippines', c: 'Spain lost Cuba and the Philippines' }, 'guerra-civil': { n: 'The Spanish Civil War begins', c: 'the Spanish Civil War began' },
    /* France */
    'hallstatt-empieza': { n: 'The Hallstatt culture begins' }, 'la-tene': { n: 'The La Tène culture begins' }, 'cesar-en-galia': { n: 'Caesar conquers Gaul', c: 'Caesar conquered Gaul' }, 'clodoveo': { n: 'Clovis, king of the Franks' }, 'pipino': { n: 'Pepin, king of the Franks' }, 'hugo-capeto': { n: 'Hugh Capet, king' }, 'valois': { n: 'The Valois begin' }, 'borbones-en-francia': { n: 'The Bourbons begin' }, 'republica-francesa': { n: 'France becomes a republic', c: 'France became a republic' }, 'cae-napoleon': { n: 'Napoleon falls', c: 'Napoleon fell', q: 'He abdicated in 1814, came back the following year and lasted a hundred days.' }, 'luis-felipe': { n: 'The July Revolution' }, 'febrero-1848': { n: 'The February Revolution' }, 'segundo-imperio': { n: 'The Second Empire begins' }, 'tercera-republica': { n: 'The Third Republic begins' }, 'vichy': { n: 'The Vichy regime begins' }, 'cuarta-republica': { n: 'The Vichy regime ends' }, 'quinta-republica': { n: 'The Fifth Republic begins' },
    'poitiers': { n: 'Charles Martel wins at Poitiers', c: 'Charles Martel won at Poitiers' }, 'juana-de-arco': { n: 'Joan of Arc is burned', c: 'Joan of Arc was burned' }, 'cien-anos-acaba': { n: 'The Hundred Years’ War ends', c: 'the Hundred Years’ War ended' }, 'san-bartolome': { n: 'The St Bartholomew’s Day massacre', c: 'the St Bartholomew’s Day massacre took place' }, 'nantes': { n: 'The Edict of Nantes', c: 'the Edict of Nantes was signed' }, 'versalles': { n: 'The court moves to Versailles', c: 'the French court moved to Versailles' }, 'bastilla': { n: 'The storming of the Bastille', c: 'the Bastille fell' }, 'napoleon-en-egipto': { n: 'Napoleon reaches Egypt', c: 'Napoleon reached Egypt' }, 'napoleon-emperador': { n: 'Napoleon, emperor', c: 'Napoleon was crowned emperor' }, 'torre-eiffel': { n: 'The Eiffel Tower', c: 'the Eiffel Tower opened' },
    /* Italy */
    'villanova': { n: 'The Villanovan culture begins' }, 'etruscos': { n: 'The Etruscans begin' }, 'roma-se-funda': { n: 'Rome is founded, by tradition', c: 'Rome was founded, by tradition' }, 'republica-romana': { n: 'The Roman Republic begins', c: 'the Roman Republic began' }, 'augusto-emperador': { n: 'Augustus, emperor', c: 'Augustus became emperor' }, 'vesubio': { n: 'Vesuvius buries Pompeii', c: 'Vesuvius buried Pompeii' }, 'coliseo': { n: 'The Colosseum opens', c: 'the Colosseum opened' }, 'edicto-de-milan': { n: 'The Edict of Milan', c: 'Rome stopped persecuting Christians' }, 'saqueo-de-roma': { n: 'The Visigoths sack Rome', c: 'the Visigoths sacked Rome' },
    'cae-roma': { n: 'The last emperor in the West falls', c: 'the last Roman emperor in the West fell', d: 'He was the last one in the West: in Constantinople, the Roman Empire went on until 1453.' }, 'teodorico': { n: 'Theodoric defeats Odoacer' }, 'justiniano-en-italia': { n: 'Justinian recovers Italy' }, 'lombardos': { n: 'The Lombards enter Italy' }, 'papas-soberanos': { n: 'The Papal States begin' }, 'carlomagno-en-italia': { n: 'Charlemagne defeats the Lombards' }, 'carlomagno-emperador': { n: 'Charlemagne, emperor', c: 'Charlemagne was crowned emperor' }, 'carolingios-acaban-italia': { n: 'The Carolingians end in Italy' }, 'oton': { n: 'Otto I, emperor' }, 'federico2-muere': { n: 'Frederick II dies' }, 'roger2': { n: 'Roger II, king of Sicily' },
    'peste-negra': { n: 'The Black Death', c: 'the Black Death arrived', d: 'The year it entered Italy; in the following ones it swept across Europe.' }, 'cupula-de-florencia': { n: 'The dome of Florence', c: 'the dome of Florence was finished' }, 'gioconda': { n: 'Leonardo paints the “Mona Lisa”', c: 'Leonardo was painting the “Mona Lisa”' }, 'capilla-sixtina': { n: 'Michelangelo finishes the Sistine Chapel', c: 'Michelangelo finished the ceiling of the Sistine Chapel' }, 'saco-de-roma': { n: 'The Sack of Rome', c: 'the troops of Charles V sacked Rome' }, 'espanoles-en-napoles': { n: 'Naples and Sicily go to Spain' }, 'lepanto': { n: 'The battle of Lepanto', c: 'the battle of Lepanto was fought' }, 'utrecht': { n: 'The Peace of Utrecht' }, 'venecia-cae': { n: 'The Republic of Venice falls' }, 'viena-1815': { n: 'The Congress of Vienna' }, 'reino-de-italia': { n: 'The kingdom of Italy is proclaimed', c: 'the kingdom of Italy was proclaimed' }, 'roma-capital': { n: 'The kingdom of Italy takes Rome' }, 'republica-italiana': { n: 'Italy becomes a republic' },
    /* Turkey */
    'hititas-empiezan': { n: 'The Hittites begin' }, 'hititas-caen': { n: 'The Hittite Empire falls', c: 'the Hittite Empire fell' }, 'frigia-empieza': { n: 'Phrygia begins' }, 'frigia-acaba': { n: 'Phrygia ends' }, 'lidia-empieza': { n: 'Lydia begins' }, 'creso-cae': { n: 'Cyrus defeats Croesus' }, 'alejandro-en-asia': { n: 'Alexander enters Asia' }, 'pergamo-a-roma': { n: 'Pergamon passes to Rome' }, 'constantinopla': { n: 'Constantinople is inaugurated', c: 'Constantinople was inaugurated' }, 'rum-empieza': { n: 'The Sultanate of Rum begins' }, 'rum-acaba': { n: 'The Sultanate of Rum ends' },
    'osman': { n: 'The Ottoman Empire begins', c: 'the Ottoman Empire began', q: 'Some count from when Osman leads his people; another, from when he declares himself independent, by tradition.' },
    'constantinopla-cae': { n: 'Constantinople falls', c: 'Constantinople fell' }, 'sultanato-abolido': { n: 'Turkey abolishes the sultanate' }, 'republica-turca': { n: 'Turkey becomes a republic', c: 'Turkey became a republic' }, 'ankara': { n: 'Timur defeats the Ottomans', c: 'Timur defeated the Ottomans at Ankara' }, 'chaldiran': { n: 'The Ottomans win at Chaldiran', c: 'the Ottomans beat the Safavids at Chaldiran' }, 'viena': { n: 'The Ottomans besiege Vienna', c: 'the Ottomans besieged Vienna' },
    /* Egypt */
    'egipto-se-une': { n: 'Egypt is unified', c: 'Egypt was unified under a single king' }, 'imperio-antiguo': { n: 'The Old Kingdom begins' }, 'imperio-antiguo-acaba': { n: 'The Old Kingdom ends' }, 'imperio-medio': { n: 'The Middle Kingdom begins' }, 'hicsos': { n: 'The Hyksos rule the delta' }, 'imperio-nuevo': { n: 'The New Kingdom begins' }, 'imperio-nuevo-acaba': { n: 'The New Kingdom ends' }, 'baja-epoca': { n: 'The Late Period begins', q: 'One counts from the pharaohs who came from Nubia and the other, from those of Sais.' }, 'cambises-en-egipto': { n: 'Cambyses conquers Egypt', c: 'the Persians conquered Egypt' }, 'persas-fuera': { n: 'Egypt shakes off the Persians' }, 'persas-vuelven': { n: 'The Persians return to Egypt' }, 'alejandro-en-egipto': { n: 'Alexander enters Egypt' }, 'roma-en-egipto': { n: 'Cleopatra dies', c: 'Cleopatra died' }, 'egipto-bizantino': { n: 'Egypt stays in the Eastern Empire', q: 'One counts from the inauguration of Constantinople and the others, from when the Roman Empire was split in two.' }, 'arabes-en-egipto': { n: 'The Arabs conquer Egypt' }, 'tulunies': { n: 'The Tulunids begin' }, 'tulunies-acaban': { n: 'The Tulunids end' }, 'ijshidies': { n: 'The Ikhshidids begin' },
    'fatimies': { n: 'The Fatimids conquer Egypt', c: 'the Fatimids conquered Egypt' }, 'saladino-en-egipto': { n: 'Saladin puts an end to the Fatimids' }, 'mamelucos': { n: 'The Mamluks take power' }, 'otomanos-en-el-cairo': { n: 'The Ottomans take Cairo', c: 'the Ottomans took Cairo' }, 'mehmet-ali': { n: 'Mehmed Ali, governor of Egypt' }, 'britanicos-en-egipto': { n: 'The British occupy Egypt' }, 'egipto-independiente': { n: 'Egypt becomes independent' }, 'republica-egipcia': { n: 'Egypt becomes a republic' }, 'suez': { n: 'The Suez Canal opens', c: 'the Suez Canal opened' }, 'tumba-de-tutankamon': { n: 'Tutankhamun’s tomb is found', c: 'Tutankhamun’s tomb was found' },
    /* Iraq */
    'uruk-empieza': { n: 'The Uruk culture begins' }, 'uruk-acaba': { n: 'The Uruk culture ends' }, 'ciudades-sumerias': { n: 'The Sumerian dynasties begin' }, 'sargon-de-acad': { n: 'Sargon founds the Akkadian Empire', c: 'Sargon founded the Akkadian Empire' }, 'acad-cae': { n: 'The Akkadian Empire falls' }, 'ur-tercera': { n: 'The Third Dynasty of Ur begins' }, 'ur-cae': { n: 'Ur falls' }, 'hititas-en-babilonia': { n: 'The Hittites take Babylon' }, 'casitas-acaban': { n: 'The Kassites end' }, 'asiria-crece': { n: 'Assyria grows', q: 'One counts from Adad-nirari II, about 911 BC; the other from Ashurnasirpal II, in 883.' }, 'ninive-cae': { n: 'Nineveh falls', c: 'Nineveh fell' }, 'ciro-en-babilonia': { n: 'Cyrus takes Babylon', c: 'Cyrus took Babylon' }, 'gaugamela': { n: 'Alexander wins at Gaugamela', c: 'Alexander beat the Persians at Gaugamela' }, 'partos-en-mesopotamia': { n: 'The Parthians take Mesopotamia' }, 'sasanidas-en-mesopotamia': { n: 'The Sasanians defeat the Parthians' }, 'ctesifonte-cae': { n: 'The Arabs take Ctesiphon' },
    'bagdad-se-funda': { n: 'Baghdad is founded', c: 'Baghdad was founded' }, 'mongoles-en-bagdad': { n: 'The Mongols take Baghdad', c: 'the Mongols took Baghdad' }, 'yalayeries': { n: 'The Jalayirids begin' }, 'qara-en-bagdad': { n: 'The Qara Qoyunlu take Baghdad' }, 'aq-en-bagdad': { n: 'The Aq Qoyunlu take Baghdad' }, 'ismail-en-bagdad': { n: 'Ismail I takes Baghdad' }, 'soliman-en-bagdad': { n: 'Suleiman takes Baghdad', c: 'Suleiman took Baghdad' }, 'abas-en-bagdad': { n: 'Abbas I takes Baghdad' }, 'murad-en-bagdad': { n: 'Murad IV takes Baghdad' }, 'britanicos-en-bagdad': { n: 'The British take Baghdad' }, 'irak-independiente': { n: 'Iraq becomes independent' },
    /* Iran */
    'elam': { n: 'Elam begins' }, 'elam-cae': { n: 'Ashurbanipal defeats Elam' }, 'medos': { n: 'The kingdom of the Medes begins', q: 'One counts from when Deioces founds the kingdom and the other, from when the Medes defeat Assyria.' }, 'ciro-vence-a-los-medos': { n: 'Cyrus defeats the Medes' }, 'persepolis-cae': { n: 'Alexander puts an end to the Persian Empire' }, 'partos': { n: 'The Parthians begin' }, 'sasanidas': { n: 'The Sasanians begin' }, 'yazdegerd-muere': { n: 'The last Sasanian king dies' }, 'tahiries': { n: 'The Tahirids begin' }, 'selyucidas': { n: 'The Seljuks take Iran' }, 'selyucidas-acaban': { n: 'The Seljuks end' }, 'mongoles-en-iran': { n: 'The Mongols invade Iran', c: 'the Mongols invaded Iran' }, 'mongoles-de-iran-acaban': { n: 'Mongol Iran breaks up' }, 'tamerlan': { n: 'Timur takes power' }, 'timuridas-acaban': { n: 'The Timurids end' }, 'qara-en-iran': { n: 'The Qara Qoyunlu take Tabriz' }, 'aq-en-iran': { n: 'The Aq Qoyunlu defeat the Qara Qoyunlu' }, 'ismail': { n: 'Ismail I, shah of Iran', c: 'Ismail I proclaimed himself shah of Iran' }, 'safavidas-caen': { n: 'The Safavids fall', q: 'The Afghans took the capital in 1722; there were shahs in name until 1736.' }, 'nader': { n: 'Nader Shah, shah of Iran' }, 'zand-acaban': { n: 'The Zands end' }, 'kayar-acaban': { n: 'The Qajars end' }, 'revolucion-irani': { n: 'The Iranian Revolution', c: 'the Iranian Revolution triumphed' },
    /* India */
    'indo-empieza': { n: 'The Indus cities begin' }, 'indo-acaba': { n: 'The Indus cities are abandoned' }, 'ganges': { n: 'The Ganges cities grow' }, 'maurya': { n: 'The Maurya Empire begins' }, 'maurya-acaba': { n: 'The Maurya Empire ends' }, 'kushan-acaba': { n: 'The Kushans end' }, 'gupta': { n: 'The Gupta Empire begins' }, 'gupta-acaba': { n: 'The Gupta Empire ends' }, 'harsha': { n: 'Harsha begins to reign' }, 'harsha-muere': { n: 'Harsha dies' }, 'pratihara': { n: 'The Pratiharas begin' }, 'mahmud-de-gazni': { n: 'Mahmud of Ghazni defeats the Pratiharas' }, 'sultanato-de-delhi': { n: 'The Delhi Sultanate begins', c: 'the Delhi Sultanate began', q: 'In 1192 the armies of Ghur win at Tarain; in 1206 their general keeps Delhi for himself.' }, 'vijayanagar': { n: 'Vijayanagara is founded' }, 'vijayanagar-cae': { n: 'Vijayanagara falls', q: 'The city was sacked in 1565; the dynasty went on, with less and less land, until 1646.' }, 'panipat': { n: 'Babur wins at Panipat', c: 'Babur won at Panipat' }, 'corona-britanica': { n: 'India passes to the British Crown', c: 'India passed to the British Crown' }, 'india-independiente': { n: 'India becomes independent', c: 'India became independent' },
    'tamerlan-en-delhi': { n: 'Timur sacks Delhi', c: 'Timur sacked Delhi' }, 'gama': { n: 'Vasco da Gama reaches India', c: 'Vasco da Gama reached India' }, 'taj-mahal': { n: 'The Taj Mahal is begun', c: 'they began to build the Taj Mahal', d: 'It is the year work began. Unesco gives it as finished in 1648.' }, 'nader-en-delhi': { n: 'Nader Shah sacks Delhi', c: 'Nader Shah sacked Delhi' }, 'plassey': { n: 'The battle of Plassey', c: 'the British won at Plassey' }, 'cipayos': { n: 'The Sepoy Rebellion', c: 'the sepoys rebelled' },
    /* China */
    'xia': { n: 'The Xia dynasty begins' }, 'shang': { n: 'The Shang dynasty begins' }, 'zhou': { n: 'The Zhou defeat the Shang' }, 'zhou-oriental': { n: 'The Zhou move east' }, 'combatientes': { n: 'The Warring States begin' }, 'china-se-unifica': { n: 'Qin Shi Huang unifies China', c: 'Qin Shi Huang unified China' }, 'han': { n: 'The Han dynasty begins' }, 'tres-reinos': { n: 'The Han dynasty ends' }, 'jin': { n: 'The Jin dynasty begins' }, 'sui': { n: 'The Sui dynasty begins' }, 'tang': { n: 'The Tang dynasty begins', c: 'the Tang dynasty began' }, 'cinco-dinastias': { n: 'The Tang dynasty ends' }, 'song': { n: 'The Song dynasty begins' }, 'song-acaba': { n: 'The Mongols put an end to the Song' }, 'liao': { n: 'The Liao dynasty begins' }, 'liao-cae': { n: 'The Liao dynasty ends' }, 'jin-yurchen': { n: 'The Jurchens found their Jin dynasty' }, 'jin-yurchen-cae': { n: 'The Mongols defeat the Jurchens' }, 'yuan': { n: 'The Yuan dynasty begins', q: 'Kublai took the name of Yuan in 1271 and defeated the last Song in 1279, and some count from the year after.' }, 'ming': { n: 'The Ming dynasty begins', c: 'the Ming dynasty began' }, 'pekin-cae': { n: 'The Manchus take Beijing', c: 'the Manchus took Beijing' }, 'republica-de-china': { n: 'China becomes a republic', c: 'China became a republic' }, 'republica-popular': { n: 'The People’s Republic of China', c: 'the People’s Republic of China was proclaimed' },
    'zheng-he': { n: 'Zheng He’s fleet sets sail', c: 'Zheng He’s fleet set sail' }, 'ciudad-prohibida': { n: 'The Forbidden City is finished', c: 'the Forbidden City was finished' }, 'opio': { n: 'The First Opium War', c: 'the First Opium War began' },
    /* Japan */
    'yayoi': { n: 'The Yayoi culture begins' }, 'kofun': { n: 'The Kofun period begins' }, 'asuka': { n: 'The Asuka period begins' }, 'nara': { n: 'The capital moves to Nara' }, 'heian': { n: 'The capital moves to Kyoto', c: 'the capital of Japan moved to Kyoto' }, 'kamakura': { n: 'The Kamakura shogunate begins', c: 'the first shogunate began', q: 'In 1185 he won the war; in 1192 the emperor gave him the title of shogun.' }, 'kamakura-cae': { n: 'The Kamakura shogunate ends' }, 'muromachi': { n: 'The Ashikaga shogunate begins', q: 'It is counted from the fall of Kamakura, from when the Ashikaga take Kyoto, from when one of them is shogun or from when there is only one court.' }, 'muromachi-acaba': { n: 'The Ashikaga shogunate ends' }, 'edo': { n: 'The Tokugawa shogunate begins', c: 'the Tokugawa shogunate began', q: 'Ieyasu won at Sekigahara in 1600, was shogun in 1603 and did away with his last rivals in 1615.' }, 'meiji': { n: 'The Meiji era begins', c: 'the Meiji era began' }, 'taisho': { n: 'The Taishō era begins' }, 'showa': { n: 'The Shōwa era begins' }, 'heisei': { n: 'The Heisei era begins' }, 'reiwa': { n: 'The Reiwa era begins' },
    'portugueses-en-japon': { n: 'The Portuguese reach Japan', c: 'the Portuguese reached Japan' }, 'corea': { n: 'Japan invades Korea', c: 'Japan invaded Korea' }, 'perry': { n: 'Perry’s ships reach Japan', c: 'Perry’s ships reached Japan' }, 'hiroshima': { n: 'The Hiroshima bomb', c: 'the bomb fell on Hiroshima' },
    /* elsewhere */
    'lutero': { n: 'Luther’s theses', c: 'Luther published his theses' }, 'lisboa': { n: 'The Lisbon earthquake', c: 'an earthquake destroyed Lisbon' }, 'estados-unidos': { n: 'The United States become independent', c: 'the United States became independent' }, 'haiti': { n: 'The revolt of the enslaved in Haiti', c: 'the enslaved people of Haiti rose up' }, 'primera-guerra': { n: 'The First World War begins', c: 'the First World War began' }, 'revolucion-rusa': { n: 'The Russian Revolution', c: 'the Russian Revolution broke out' }, 'segunda-guerra': { n: 'The Second World War begins', c: 'the Second World War began' }, 'muro-de-berlin': { n: 'The Berlin Wall falls', c: 'the Berlin Wall fell' }, 'revolucion-mexicana': { n: 'The Mexican Revolution', c: 'the Mexican Revolution began' },
  },

  /* what one needs to know to read the dates of a state or a reign properly */
  sobre: {
    'tenochtitlan': 'The city, before it ruled over others.', 'azteca': 'Three allied cities: Tenochtitlan, Texcoco and Tlacopan.', 'cuzco': 'The Incas, before their expansion.', 'huascar-y-atahualpa': 'Two brothers at war for the throne.',
    'yenne': 'A city with no known king, older than today’s Djenné.', 'pachas': 'At first Morocco appointed them; later they ruled on their own account.',
    'visigodos': 'In the early years, with the Suebi and the Vandals.', 'cordoba': 'An emirate from 756 and a caliphate from 929.', 'asturias': 'The same kingdom, with its capital in Oviedo and later in León.', 'castilla': 'Two crowns that joined and parted several times.', 'reyes-catolicos': 'Two crowns with the same monarchs, each with its own laws.',
    'juan2': 'King of Castile. He came to the throne aged one, on the death of his father, Henry III.', 'enrique4': 'King of Castile.', 'isabel-y-fernando': 'Isabella reigned in Castile from 1474 and Ferdinand in Aragon from 1479.', 'juana': 'Her father, Ferdinand, governed for her, and then her son Charles. She was queen, in name, until 1555.', 'carlos1': 'The emperor Charles V.',
    'borbones-espana': 'Between 1808 and 1813 the king was Joseph I, Napoleon’s brother.', 'jose1': 'Napoleon’s brother. Meanwhile, half of Spain recognised Ferdinand VII.',
    'republica4': 'First there was a provisional government; the constitution of the Fourth Republic dates from 1946.',
    'ciudades-italia': 'Venice, Genoa, Milan, Florence and others. In name, the emperor was still the lord of almost all of them.', 'sicilia': 'A kingdom that split in two and came together again, with Norman, German, French and Aragonese kings.', 'italia-napoleon': 'Republics allied to France and, later, a kingdom with Napoleon as king.', 'restauracion-italia': 'Naples, Sardinia, Tuscany and other kingdoms and duchies; the north-east belonged to Austria.',
    'bizancio': 'It is the eastern half of the Roman Empire, and its people called themselves Romans: that is why it has the same colour.', 'italia-bizantina': 'Ravenna, Rome and the south, governed from Constantinople.', 'egi-bizancio': 'Governed from Constantinople. The Persians held it for some years, early in the 7th century.', 'ana-helenisticos': 'The kingdoms Alexander left and those that came out of them: Seleucids, Pergamon, Pontus, Cappadocia.',
    'mehmed2a': 'His first reign, as a boy. He returned to the throne in 1451.', 'murad2b': 'He returned to the throne after leaving it to his son.', 'mustafa1b': 'His second reign.',
    'egi-califato': 'A province of the Umayyad caliphs and, later, of the Abbasids.', 'egi-califato2': 'Once again a province of the Abbasid caliphs.', 'al-andalus-califal': 'A province of the Umayyad caliphs of Damascus.', 'egi-britanico': 'With troops from 1882 and as a protectorate from 1914. The dynasty of Mehmed Ali stayed on the throne.', 'mamelucos': 'Soldiers bought as slaves in childhood, who took power for themselves.',
    'babilonia': 'Several Amorite kingdoms. With Hammurabi, Babylon prevails over the others.', 'mes-qara': 'In Turkish, “those of the black sheep”.', 'mes-aq': 'In Turkish, “those of the white sheep”.', 'ira-qara': 'In Turkish, “those of the black sheep”.', 'ira-aq': 'In Turkish, “those of the white sheep”.',
    'dinastias-iranias': 'Tahirids, Saffarids, Samanids, Buyids and Ghaznavids, often several at a time.', 'afsaries-y-zand': 'The descendants of Nader Shah and, in Shiraz, the Zands.',
    'kushan': 'Between the Mauryas and the Guptas several kingdoms ruled at the same time: Shungas, Indo-Greeks, Sakas, Satavahanas and Kushans. The band is named after one of them.', 'compania': 'A company with its own army, which governed much of India in the name of the Mughals.', 'mogol': 'From the middle of the 18th century, the emperors ruled over little more than Delhi.', 'raj': 'India governed by the British Crown.', 'humayun': 'He lost the throne and won it back in 1555.', 'humayun2': 'His second reign.',
    'jin': 'The Jin and, from the 5th century, different dynasties in the north and in the south.', 'song': 'From 1127, only the south: the north belonged to the Jurchens.', 'republica-china': 'Since 1949 it has carried on in Taiwan.', 'zhengtong': 'The Mongols captured him in 1449. He returned to the throne in 1457 with another era name, Tianshun.', 'tianshun': 'The same emperor as Zhengtong, back on the throne.',
    'yoshitane': 'He was driven out in 1493 and came back in 1508.', 'yoshitane2': 'His second term.', 'nobunaga': 'He was not a shogun: he ruled without that title.', 'hideyoshi': 'He was not a shogun: he ruled without that title.', 'muromachi': 'Until 1392 there were two courts, each with its own emperor.',
  },

  certeza: {
    una: 'We have found only one source that gives this date.',
    difieren: 'The sources disagree.',
    hacia: 'The sources agree, and give it as approximate.',
    igual: 'The sources agree.',
  },

  fuentes: {
    met: 'Metropolitan Museum of Art, New York', museosvaticanos: 'Vatican Museums', modeurope: 'Encyclopedia of Modern Europe', earlymodern: 'Europe, 1450 to 1789: Encyclopedia of the Early Modern World', quirinale: 'Presidency of the Italian Republic', kunaicho: 'Imperial Household Agency, Japan', louvre: 'Louvre Museum', bne: 'National Library of Spain', nam: 'National Army Museum, London', bnf: 'National Library of France', napoleon: 'Fondation Napoléon', sardis: 'Archaeological Exploration of Sardis, Harvard and Cornell', larousse: 'Larousse encyclopedia', ucsd: 'University of California San Diego', cdmx: 'Government of Mexico City', menil: 'The Menil Collection, Houston', radiocarbon: 'radiocarbon study in the journal “Radiocarbon”',
    unesco: 'Unesco', whe: 'World History Encyclopedia', embmali: 'Embassy of Mali in Germany', historyfiles: 'The History Files', columbiaenc: 'Columbia Encyclopedia', prado: 'Museo del Prado', pares: 'PARES, State Archives of Spain', cervantes: 'Biblioteca Virtual Miguel de Cervantes', ebsco: 'EBSCO Research Starters', vaticano: 'Holy See', catholic: 'Catholic Encyclopedia', ashmolean: 'Ashmolean Museum, Oxford', estado: 'US Department of State, Office of the Historian',
    islamiccoins: 'Islamic Coins Group', cambridge: 'Cambridge University Press', ucla: 'UCLA Encyclopedia of Egyptology', iranica: 'Encyclopædia Iranica', loc: 'Library of Congress', griffith: 'Griffith Institute, University of Oxford', versalles: 'Palace of Versailles', archaeology: '“Archaeology” magazine', duomo: 'Opera di Santa Maria del Fiore', iwm: 'Imperial War Museums, London', ww1: '1914-1918 Online, Free University of Berlin', bpb: 'Federal Agency for Civic Education, Germany',
    harvard: 'Harvard University', columbia: 'Columbia University', nla: 'National Library of Australia', british: 'British Museum', kotobank: 'Kotobank, Japanese encyclopedias', jref: 'Japan Reference', history: 'History (television channel)', waraku: '“Waraku” magazine',
  },

  pasos: {
    corte: { n: 'One year, thirteen places', d: 'The line cuts all thirteen places at the same year. In 1492, when Columbus crosses the Atlantic, on the other side Ahuitzotl rules in Mexico and Topa Inca Yupanqui in the Andes. Drag and you will see who was around in any other year.' },
    azteca: { n: 'As long as the Aztec Empire', d: 'The cut can also last as long as something did. The Aztec Empire, some 93 years. In that time 12 popes passed through Rome.' },
    dos: { n: 'Two endings in one year', d: 'In 1453 Constantinople falls and the Hundred Years’ War ends. They are told in different chapters, and they belong to the same year.' },
    roma: { n: 'One colour, five places', d: 'In the year 117 a single colour holds Spain, France, Italy, Turkey and Egypt: it is Rome. Meanwhile, in China, the Han dynasty. Colour says that it is the same empire, and nothing more.' },
    mongoles: { n: 'Another colour, three', d: 'In 1279 the Mongols put an end to the Song and hold China, Iran and Iraq at the same time.' },
    vida: { n: 'A lifetime', d: 'Someone born in 1492 who lived for 80 years heard of Luther, of the voyage round the world and of the fall of Tenochtitlan, and lived to see Lepanto. Try the year in which someone in your family was born.' },
    duda: { n: 'An edge that fades', d: 'When does the Inca Empire begin? The books say 1438; radiocarbon, a few decades earlier. If the sources disagree, the edge of the band is as wide as the gap between them.' },
    todo: { n: 'All of written history', d: 'Between Khufu’s pyramid and the death of Cleopatra some 2 500 years went by. Between Cleopatra and today, fewer: some 2 050. The next event is for you to choose.' },
  },

  notas: [
    { t: 'The places that are not here', d: 'There is no row for the Maya, the Khmer, Ethiopia, England, Germany, Russia, Korea or almost anywhere else. Thirteen is what fits on a phone before the bands stop being legible, and choosing them was up to us: they are not the thirteen that matter most. Events from elsewhere go in a row of their own, or on the ruler if there is no room.' },
    { t: 'What a band says', d: 'That this state ruled over a good part of what is that place today, not over all of it, nor everywhere at once. Borders are not drawn: they would take one map per year. The names are today’s, because they are the ones that help people find their way; in 1492 there was no Iraq, and no Italy.' },
    { t: 'What is not measured', d: 'Neither population, nor wealth, nor who was more powerful. A longer band lasted longer, and nothing more.' },
    { t: 'The reigns', d: 'Between 1400 and 1800 they are all there for the places where they are known. Before and after, only a few well-known ones. Where there are none it is because nobody reigned over the whole place, because there was a war for the throne or because we have not found a source that says so. The list for Italy is that of the popes and, before them, of a few Roman emperors.' },
    { t: 'Who wins in a changeover year', d: 'Whoever arrives. In 1516 the cut says Charles I, not Joanna or Ferdinand. An event is drawn in the middle of its year, because for many of them the day is not known.' },
    { t: 'Two sources per date', d: 'Each date has been read, whenever possible, in two different institutions, and the details say which. Nothing is averaged. When they disagree, it is often not about the year but about what each one counts as the beginning. Those we have found in only one say so.' },
    { t: 'The calendars', d: 'The Chinese and Muslim years do not begin on 1 January, and one of theirs falls across two of ours: that is why two sources can be a year apart without either being wrong. In China what is counted is eras, which begin on the new year after the death of the previous emperor. And there was no year zero: 1 BC is followed by 1.' },
    { t: 'The events', d: 'They are the ones that open or close a state and a few more, chosen because they are the ones people use as landmarks. Those from science come from “How long ago”, with their dates and sources.' },
  ],
};
