/* ---------- Utilitários ---------- */
const $ = (s) => document.querySelector(s);

const isNumberInRange = (v, a, b) => typeof v == 'number' && v >= a && v <= b;

const roundWeight = (v) => +(+v).toFixed(2);

/**
 * 1RM estimado pela fórmula de Epley.
 */
const estimateOneRepMax = (w, r) => w * (1 + r / 30);

const floorToIncrement = (w, i) => roundWeight(Math.max(i, Math.floor(w / i + 1e-9) * i));

/* ---------- Formatação ---------- */
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';');

const formatWeight = (exercise, w) =>
    exercise.eq == 'Halteres'
        ? `${roundWeight(w)} kg por mão (${roundWeight(w * 2)} kg total)`
        : `${roundWeight(w)} kg`;

const formatDate = (t) => new Date(t).toLocaleDateString('pt-BR');
/* carga base: a mais repetida entre as que alcançam o mínimo; empate: a maior */

/* ---------- Exercícios e instruções. [nome, grupo, equipamento, incremento, séries, repMin, repMax, descanso, rir] ---------- */
const EXERCISES = {
    si: ['Supino inclinado com halteres', 'Peito', 'Halteres', 2.0, 4, 6, 8, 150, 1],
    sr: ['Supino reto com barra', 'Peito', 'Barra', 2.5, 3, 6, 8, 150, 1],
    cc: ['Crossover na polia', 'Peito', 'Cabo', 2.5, 2, 10, 15, 75, 0],
    dh: ['Desenvolvimento com halteres', 'Ombros', 'Halteres', 2.0, 3, 6, 10, 120, 1],
    elc: ['Elevação lateral na polia', 'Ombros', 'Cabo', 1.0, 3, 12, 15, 75, 0],
    tt: ['Tríceps testa com barra W', 'Tríceps', 'Barra', 2.0, 3, 8, 12, 90, 0],
    tc: ['Tríceps na polia com corda', 'Tríceps', 'Cabo', 2.5, 2, 10, 15, 75, 0],
    pf: ['Puxada alta pronada', 'Costas', 'Cabo', 2.5, 3, 6, 10, 120, 1],
    rc: ['Remada curvada com barra', 'Costas', 'Barra', 2.5, 3, 6, 10, 150, 1],
    ra: ['Remada articulada com apoio no peito', 'Costas', 'Máquina', 2.5, 3, 8, 12, 105, 1],
    pu: ['Puxada unilateral na polia (por lado)', 'Costas', 'Cabo', 2.5, 2, 10, 15, 75, 0],
    ci: ['Crucifixo inverso', 'Trapézio e deltoide posterior', 'Máquina', 2.5, 2, 12, 15, 75, 0],
    en: [
        'Encolhimento com halteres',
        'Trapézio e deltoide posterior',
        'Halteres',
        2.0,
        2,
        10,
        15,
        90,
        0,
    ],
    rw: ['Rosca direta com barra W', 'Bíceps', 'Barra', 2.0, 3, 8, 12, 90, 0],
    ri: ['Rosca inclinada com halteres', 'Bíceps', 'Halteres', 1.0, 2, 10, 12, 90, 0],
    rm: ['Rosca martelo', 'Antebraço', 'Halteres', 1.0, 2, 10, 12, 75, 0],
    rp: ['Flexão de punho', 'Antebraço', 'Barra', 1.0, 2, 12, 15, 60, 0],
    ep2: ['Extensão de punho', 'Antebraço', 'Barra', 1.0, 2, 12, 15, 60, 0],
    ag: ['Agachamento livre', 'Quadríceps', 'Barra', 2.5, 3, 6, 8, 150, 1],
    lp: ['Leg press 45°', 'Quadríceps', 'Máquina', 5.0, 3, 8, 12, 120, 1],
    ex: ['Cadeira extensora', 'Quadríceps', 'Máquina', 2.5, 2, 12, 15, 75, 0],
    fl: ['Mesa flexora', 'Posteriores e glúteos', 'Máquina', 2.5, 3, 10, 12, 90, 0],
    ep: ['Elevação pélvica', 'Posteriores e glúteos', 'Barra', 5.0, 2, 8, 12, 120, 1],
    ad: ['Cadeira adutora', 'Adutores e abdutores', 'Máquina', 2.5, 2, 12, 15, 75, 0],
    pe: ['Panturrilha em pé', 'Panturrilhas e tibial', 'Máquina', 5.0, 3, 8, 12, 75, 0],
    tb: [
        'Elevação de ponta dos pés (tibial anterior)',
        'Panturrilhas e tibial',
        'Peso corporal',
        0.0,
        2,
        15,
        20,
        60,
        0,
    ],
    sm: ['Supino inclinado na máquina', 'Peito', 'Máquina', 2.5, 2, 8, 12, 105, 1],
    pn: ['Puxada alta neutra', 'Costas', 'Cabo', 2.5, 3, 8, 12, 120, 1],
    rt: ['Remada baixa com triângulo', 'Costas', 'Cabo', 2.5, 2, 8, 12, 105, 1],
    el: ['Elevação lateral com halteres', 'Ombros', 'Halteres', 1.0, 3, 12, 15, 75, 0],
    sc: ['Rosca Scott', 'Bíceps', 'Barra', 1.0, 2, 10, 12, 90, 0],
    tf: ['Tríceps francês na polia', 'Tríceps', 'Cabo', 2.5, 2, 10, 15, 90, 0],
    tr: ['Stiff com barra', 'Posteriores e glúteos', 'Barra', 2.5, 3, 8, 10, 150, 1],
    fs: ['Cadeira flexora', 'Posteriores e glúteos', 'Máquina', 2.5, 3, 10, 12, 90, 0],
    hk: ['Agachamento hack', 'Quadríceps', 'Máquina', 5.0, 3, 8, 12, 120, 1],
    ab2: ['Cadeira abdutora', 'Adutores e abdutores', 'Máquina', 2.5, 2, 15, 20, 75, 0],
    ps: ['Panturrilha sentada', 'Panturrilhas e tibial', 'Máquina', 2.5, 3, 12, 20, 75, 0],
    ap: ['Abdominal na polia', 'Abdômen', 'Cabo', 2.5, 3, 10, 15, 60, 0],
    ej: ['Elevação de joelhos na barra', 'Abdômen', 'Peso corporal', 0.0, 3, 10, 15, 60, 0],
    pr: ['Prancha abdominal (segundos)', 'Abdômen', 'Peso corporal', 0.0, 2, 30, 60, 60, 0],
    am: ['Abdominal na máquina', 'Abdômen', 'Máquina', 2.5, 3, 10, 15, 60, 0],
    ar: ['Abdominal reverso', 'Abdômen', 'Peso corporal', 0.0, 3, 12, 15, 60, 0],
    pl: ['Prancha lateral (segundos, por lado)', 'Abdômen', 'Peso corporal', 0.0, 2, 30, 45, 60, 0],
    pd: ['Crucifixo na máquina', 'Peito', 'Máquina', 2.5, 3, 8, 12, 90, 0],
    tp: ['Tríceps na polia', 'Tríceps', 'Cabo', 2.5, 3, 8, 12, 90, 0],
    rb: ['Remada baixa', 'Costas', 'Cabo', 2.5, 3, 8, 12, 90, 0],
    rd: ['Rosca direta', 'Bíceps', 'Barra', 2.5, 3, 8, 12, 90, 0],
    ab: ['Agachamento búlgaro', 'Quadríceps', 'Halteres', 2.5, 3, 8, 12, 90, 0],
};

/* biblioteca */
const EXERCISE_GUIDE = {
    sr: [
        'Peitoral',
        'Barra, banco reto',
        'Tríceps, deltoide anterior',
        'Deitado, pés no chão, barra sobre os ombros, braços estendidos.',
        'Desça até o meio do peito e empurre até estender.',
        'Escápulas juntas e apoiadas.',
        'Quicar a barra no peito.',
    ],
    si: [
        'Peitoral',
        'Halteres, banco inclinado',
        'Deltoide anterior, tríceps',
        'Banco a 30°, halteres acima do peito.',
        'Desça até a linha do peito e suba sem chocar os halteres.',
        'Punhos sobre os cotovelos.',
        'Inclinar demais o banco.',
    ],
    pd: [
        'Peitoral',
        'Máquina, adução horizontal',
        'Deltoide anterior',
        'Costas apoiadas, braços abertos, cotovelos levemente flexionados.',
        'Feche à frente do peito e volte controlando.',
        'Mantenha o ângulo dos cotovelos.',
        'Abrir além do confortável.',
    ],
    dh: [
        'Ombros',
        'Halteres, empurrada vertical',
        'Tríceps, trapézio',
        'Sentado, halteres na altura das orelhas.',
        'Empurre acima da cabeça e desça devagar.',
        'Abdômen firme.',
        'Arquear a lombar.',
    ],
    el: [
        'Ombros',
        'Halteres, braços para o lado',
        'Trapézio',
        'Em pé, halteres ao lado do corpo.',
        'Eleve até a linha dos ombros e desça controlando.',
        'Conduza pelos cotovelos.',
        'Usar impulso do tronco.',
    ],
    ci: [
        'Ombros',
        'Máquina, deltoide posterior',
        'Romboides, trapézio',
        'Peito no apoio, braços à frente.',
        'Abra os braços para trás e retorne devagar.',
        'Ombros longe das orelhas.',
        'Puxar com as costas e dar impulso.',
    ],
    pf: [
        'Costas',
        'Polia alta, puxada vertical',
        'Bíceps, romboides',
        'Sentado, coxas presas, braços estendidos acima.',
        'Puxe a barra até o alto do peito e estenda de volta.',
        'Puxe com os cotovelos.',
        'Puxar atrás da nuca.',
    ],
    rc: [
        'Costas',
        'Barra, tronco inclinado',
        'Bíceps, lombar',
        'Joelhos flexionados, tronco inclinado, coluna neutra.',
        'Puxe a barra ao abdômen e desça até estender.',
        'Tronco fixo.',
        'Arredondar a lombar.',
    ],
    rb: [
        'Costas',
        'Polia baixa, puxada horizontal',
        'Bíceps, deltoide posterior',
        'Sentado, pés apoiados, braços estendidos.',
        'Puxe ao abdômen e volte controlando.',
        'Peito aberto.',
        'Balançar o tronco.',
    ],
    rd: [
        'Bíceps',
        'Barra, cotovelos fixos',
        'Antebraços',
        'Em pé, braços estendidos, palmas para cima.',
        'Flexione os cotovelos e desça devagar.',
        'Cotovelos junto ao corpo.',
        'Jogar o quadril.',
    ],
    rm: [
        'Bíceps',
        'Halteres, pegada neutra',
        'Braquiorradial',
        'Em pé, palmas voltadas uma para a outra.',
        'Flexione sem girar os punhos e desça.',
        'Desça até estender.',
        'Balançar os ombros.',
    ],
    rp: [
        'Antebraços',
        'Barra, só os punhos',
        'Flexores dos dedos',
        'Sentado, antebraços nas coxas, palmas para cima.',
        'Flexione os punhos e retorne.',
        'Amplitude confortável.',
        'Mover os cotovelos.',
    ],
    tp: [
        'Tríceps',
        'Polia alta, empurrar para baixo',
        'Antebraços',
        'Em pé, cotovelos ao lado do tronco, flexionados.',
        'Estenda os cotovelos e volte devagar.',
        'Só o antebraço se move.',
        'Abrir os cotovelos.',
    ],
    tf: [
        'Tríceps',
        'Polia, braços acima da cabeça',
        'Ancôneo',
        'De costas para a polia, mãos atrás da cabeça.',
        'Estenda os braços e retorne alongando.',
        'Cotovelos apontados à frente.',
        'Arquear a lombar.',
    ],
    ag: [
        'Quadríceps',
        'Barra nas costas',
        'Glúteos, lombar, abdômen',
        'Em pé, barra no trapézio, pés na largura dos ombros.',
        'Sente para baixo até onde mantiver a coluna neutra e suba.',
        'Joelhos na direção dos pés.',
        'Calcanhar sair do chão.',
    ],
    lp: [
        'Quadríceps',
        'Máquina, empurrar plataforma',
        'Glúteos, posteriores',
        'Sentado, lombar apoiada, pés na plataforma.',
        'Flexione os joelhos e empurre sem travar.',
        'Controle a descida.',
        'Tirar o quadril do banco.',
    ],
    ex: [
        'Quadríceps',
        'Máquina, extensão de joelho',
        'Sem secundário relevante',
        'Sentado, joelho alinhado ao eixo, rolo sobre o tornozelo.',
        'Estenda as pernas e desça devagar.',
        'Pausa curta no topo.',
        'Chutar com impulso.',
    ],
    ab: [
        'Quadríceps',
        'Halteres, uma perna no banco',
        'Glúteos, adutores',
        'Pé de trás no banco, halteres ao lado.',
        'Desça o joelho de trás e suba pela perna da frente.',
        'Passada longa o bastante.',
        'Joelho cair para dentro.',
    ],
    tr: [
        'Posteriores',
        'Barra, dobrar o quadril',
        'Glúteos, lombar',
        'Em pé, barra nas coxas, joelhos semiflexionados.',
        'Leve o quadril para trás até alongar e retorne.',
        'Barra rente às pernas.',
        'Arredondar as costas.',
    ],
    fl: [
        'Posteriores',
        'Máquina deitada',
        'Panturrilhas',
        'De bruços, rolo acima do calcanhar.',
        'Flexione os joelhos e estenda devagar.',
        'Quadril apoiado.',
        'Levantar o quadril.',
    ],
    ep: [
        'Glúteos',
        'Barra sobre o quadril',
        'Posteriores',
        'Costas no banco, barra no quadril, pés no chão.',
        'Eleve até alinhar tronco e coxas e desça.',
        'Queixo recolhido.',
        'Hiperestender a lombar.',
    ],
    pe: [
        'Panturrilhas',
        'Máquina, joelhos estendidos',
        'Sóleo',
        'Ponta dos pés na base, calcanhares livres.',
        'Desça alongando e suba na ponta dos pés.',
        'Pausa em cima e embaixo.',
        'Repetições curtas.',
    ],
    ps: [
        'Panturrilhas',
        'Máquina sentado, joelhos a 90°',
        'Gastrocnêmio',
        'Sentado, apoio sobre as coxas, pontas na base.',
        'Desça os calcanhares e eleve ao máximo.',
        'Movimento lento.',
        'Quicar embaixo.',
    ],
};

Object.assign(EXERCISE_GUIDE, {
    cc: [
        'Peito',
        'Polia alta',
        'Deltoide anterior',
        'Um pé à frente, braços abertos.',
        'Aproxime as mãos num arco e volte.',
        'Cotovelos levemente flexionados.',
        'Transformar em supino.',
    ],
    elc: [
        'Ombros',
        'Polia baixa, um braço',
        'Trapézio',
        'De lado para a polia.',
        'Eleve até o ombro e desça.',
        'Conduza pelo cotovelo.',
        'Inclinar o tronco.',
    ],
    tt: [
        'Tríceps',
        'Barra W, deitado',
        'Ancôneo',
        'Deitado, braços estendidos.',
        'Flexione os cotovelos até perto da testa e estenda.',
        'Braços parados.',
        'Abrir os cotovelos.',
    ],
    tc: [
        'Tríceps',
        'Polia alta com corda',
        'Antebraços',
        'Cotovelos junto ao tronco.',
        'Estenda, afastando a corda no final.',
        'Só o antebraço se move.',
        'Jogar o corpo.',
    ],
    ra: [
        'Costas',
        'Máquina, peito apoiado',
        'Bíceps',
        'Peito no apoio, braços estendidos.',
        'Puxe os cotovelos para trás e volte.',
        'Peito sempre apoiado.',
        'Encolher os ombros.',
    ],
    pu: [
        'Costas',
        'Polia, um braço',
        'Bíceps',
        'Braço estendido acima.',
        'Puxe o cotovelo até o quadril e volte.',
        'Comece pelo lado mais fraco.',
        'Girar o tronco.',
    ],
    en: [
        'Trapézio e deltoide posterior',
        'Halteres ao lado',
        'Antebraços',
        'Em pé, braços estendidos.',
        'Eleve os ombros e desça.',
        'Pausa no topo.',
        'Girar os ombros.',
    ],
    rw: [
        'Bíceps',
        'Barra W, em pé',
        'Antebraços',
        'Braços estendidos.',
        'Flexione os cotovelos e desça.',
        'Cotovelos fixos.',
        'Usar o quadril.',
    ],
    ri: [
        'Bíceps',
        'Banco inclinado',
        'Antebraços',
        'Braços pendentes atrás do tronco.',
        'Flexione sem mover os ombros.',
        'Desça até estender.',
        'Levar os cotovelos à frente.',
    ],
    ep2: [
        'Antebraço',
        'Barra, palmas para baixo',
        'Extensores',
        'Antebraços apoiados.',
        'Estenda os punhos e retorne.',
        'Carga leve.',
        'Mover os cotovelos.',
    ],
    ad: [
        'Adutores e abdutores',
        'Máquina, fechar pernas',
        'Glúteos',
        'Sentado, pernas afastadas.',
        'Feche as coxas e volte.',
        'Controle a volta.',
        'Bater os pesos.',
    ],
    tb: [
        'Panturrilhas e tibial',
        'Calcanhares no chão',
        'Sem secundário relevante',
        'Costas na parede.',
        'Eleve a ponta dos pés e desça.',
        'Amplitude completa.',
        'Dobrar o quadril.',
    ],
    sm: [
        'Peito',
        'Máquina inclinada',
        'Tríceps, ombros',
        'Pegadas na altura do peito superior.',
        'Empurre e volte.',
        'Escápulas apoiadas.',
        'Travar com impacto.',
    ],
    pn: [
        'Costas',
        'Polia alta, palmas frente a frente',
        'Bíceps',
        'Braços estendidos acima.',
        'Puxe até o peito e estenda.',
        'Cotovelos para baixo.',
        'Deitar o tronco.',
    ],
    rt: [
        'Costas',
        'Polia baixa, triângulo',
        'Bíceps',
        'Sentado, braços estendidos.',
        'Puxe ao abdômen e volte.',
        'Peito aberto.',
        'Balançar.',
    ],
    sc: [
        'Bíceps',
        'Banco Scott',
        'Antebraços',
        'Braços apoiados, estendidos sem travar.',
        'Flexione e desça devagar.',
        'Axilas no apoio.',
        'Soltar o peso embaixo.',
    ],
    fs: [
        'Posteriores e glúteos',
        'Máquina sentado',
        'Panturrilhas',
        'Sentado, rolo atrás do tornozelo.',
        'Flexione os joelhos e volte.',
        'Quadril no banco.',
        'Levantar o quadril.',
    ],
    hk: [
        'Quadríceps',
        'Máquina hack',
        'Glúteos',
        'Costas apoiadas, pés na plataforma.',
        'Desça com controle e empurre.',
        'Joelhos na direção dos pés.',
        'Tirar a lombar do apoio.',
    ],
    ab2: [
        'Adutores e abdutores',
        'Máquina, abrir pernas',
        'Glúteo médio',
        'Sentado, pernas juntas.',
        'Afaste as coxas e volte.',
        'Sem impulso.',
        'Balançar o tronco.',
    ],
    ap: [
        'Abdômen',
        'Polia alta, ajoelhado',
        'Oblíquos',
        'Ajoelhado, corda junto à cabeça.',
        'Enrole o tronco para baixo e volte.',
        'Mova a coluna, não o quadril.',
        'Puxar com os braços.',
    ],
    ej: [
        'Abdômen',
        'Suspenso na barra',
        'Flexores do quadril',
        'Pendurado, pernas estendidas.',
        'Leve os joelhos ao peito e desça.',
        'Sem balanço.',
        'Usar impulso.',
    ],
    pr: [
        'Abdômen',
        'Isometria',
        'Ombros, glúteos',
        'Antebraços e pontas dos pés no chão.',
        'Mantenha o corpo alinhado.',
        'Contraia glúteos.',
        'Deixar o quadril cair.',
    ],
    am: [
        'Abdômen',
        'Máquina',
        'Oblíquos',
        'Sentado, mãos nos apoios.',
        'Flexione o tronco e volte.',
        'Expire ao descer.',
        'Empurrar com os braços.',
    ],
    ar: [
        'Abdômen',
        'No solo',
        'Flexores do quadril',
        'Deitado, joelhos flexionados.',
        'Eleve o quadril em direção ao peito.',
        'Movimento curto e lento.',
        'Balançar as pernas.',
    ],
    pl: [
        'Abdômen',
        'Isometria lateral',
        'Glúteo médio',
        'De lado, apoiado no antebraço.',
        'Mantenha o quadril elevado.',
        'Corpo em linha.',
        'Girar o tronco.',
    ],
});

/* ---------- IDs da ExerciseDB ---------- */
/* demonstrações: ExerciseDB V1. Só vale nome EXATO; sem correspondência segura, sem GIF (ep, ab) */
const norm = (t) =>
    String(t)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

/* associação por exerciseId: o nome exibido não interfere */
const EXERCISE_MEDIA = {
    ab: ['qx4fgX7', 'dumbbell single leg split squat'],
    pd: ['v3xmPAR', 'lever seated fly'],
    tp: ['3ZflifB', 'cable pushdown'],
    rb: ['fUBheHs', 'cable seated row'],
    rd: ['25GPyDY', 'barbell curl'],
    sr: ['EIeI8Vf', 'barbell bench press'],
    si: ['ns0SIbU', 'dumbbell incline bench press'],
    cc: ['0CXGHya', 'cable cross-over variation'],
    dh: ['znQUdHY', 'dumbbell seated shoulder press'],
    elc: ['goJ6ezq', 'cable lateral raise'],
    tc: ['dU605di', 'cable pushdown (with rope attachment)'],
    pf: ['eYnzaCm', 'cable bar lateral pulldown'],
    rc: ['eZyBC3j', 'barbell bent over row'],
    pu: ['U5INZY6', 'cable one arm pulldown'],
    ci: ['myfUsKf', 'lever seated reverse fly'],
    en: ['NJzBsGJ', 'dumbbell shrug'],
    rw: ['6TG6x2w', 'ez barbell curl'],
    ri: ['ae9UoXQ', 'dumbbell incline curl'],
    rm: ['slDvUAU', 'dumbbell hammer curl'],
    rp: ['82LxxkW', 'barbell wrist curl'],
    ep2: ['LsZkfU6', 'barbell reverse wrist curl'],
    ag: ['qXTaZnJ', 'barbell full squat'],
    ex: ['my33uHU', 'lever leg extension'],
    fl: ['17lJ1kr', 'lever lying leg curl'],
    ad: ['oHsrypV', 'lever seated hip adduction'],
    pe: ['ykUOVze', 'lever standing calf raise'],
    sm: ['jHAnWmT', 'lever incline chest press'],
    pn: ['4c9BhzB', 'cable lateral pulldown with v-bar'],
    rt: ['fUBheHs', 'cable seated row'],
    el: ['DsgkuIt', 'dumbbell lateral raise'],
    sc: ['qOgPVf6', 'barbell preacher curl'],
    tf: ['2IxROQ1', 'cable overhead triceps extension (rope attachment)'],
    tr: ['wQ2c4XD', 'barbell romanian deadlift'],
    fs: ['Zg3XY7P', 'lever seated leg curl'],
    hk: ['Qa55kX1', 'sled hack squat'],
    ab2: ['CHpahtl', 'lever seated hip abduction'],
    ps: ['bOOdeyc', 'lever seated calf raise'],
    ap: ['WW95auq', 'cable kneeling crunch'],
    am: ['Wgaz7pm', 'lever seated crunch'],
    ar: ['nCU1Ekp', 'reverse crunch'],
    lp: ['10Z2DXU', 'sled 45\u00b0 leg press'],
};

const MEDIA_CANDIDATES = {
    tt: [
        ['6CKUx7o', 'ez bar lying close grip triceps extension behind head'],
        ['h8LFzo9', 'barbell lying triceps extension skull crusher'],
    ],
    ra: [
        ['aaXr7ld', 'lever t bar row'],
        ['BgljGjd', 'lever reverse t-bar row'],
        ['nZZZy9m', 'lever high row'],
    ],
    ep: [
        ['qKBpF7I', 'barbell glute bridge'],
        ['qg2PGl6', 'barbell glute bridge two legs on bench (male)'],
    ],
    tb: [['Y4QlY8z', 'smith toe raise']],
    ej: [
        ['VEcJRo2', 'hanging leg hip raise'],
        ['03lzqwk', 'assisted hanging knee raise'],
    ],
    pr: [['VBAWRPG', 'weighted front plank']],
    pl: [
        ['5VXmnV5', 'bodyweight incline side plank'],
        ['RKjH6Lt', 'side bridge v. 2'],
    ],
};

/* ---------- Treinos ("id:n" muda o número de séries) ---------- */
const WORKOUTS = {
    Push: 'si sr cc dh elc tt tc',
    Pull: 'pf rc ra pu ci en rw ri rm rp ep2',
    Legs: 'ag lp ex fl ep ad pe tb',
    Upper: 'sr sm pn rt el ci sc tf',
    Lower: 'tr fs ep:3 hk ab2 ps',
    'Abdômen A': 'ap ej pr',
    'Abdômen B': 'am ar pl',
};

/* ---------- Dados, validação e backup ---------- */
const STORAGE_KEY = 'trainly-prog';

let state = {
    db: {},
    old: [],
    day: 'Push',
    pos: {},
    rest: 90,
    auto: true,
    end: 0,
    left: 0,
    rec: true,
};

let canSave = true;

const BACKUP_KEY = STORAGE_KEY + '-bak';

const isValidSet = (c) =>
    c &&
    isNumberInRange(c.w, 0, 1000) &&
    isNumberInRange(c.r, 0, 100) &&
    isNumberInRange(c.rir, 0, 10) &&
    ['a', 'p', 'e', undefined].includes(c.t);

const isValidExercise = (exercise) =>
    exercise &&
    exercise.pr &&
    isNumberInRange(exercise.pr.w, 0, 1000) &&
    isNumberInRange(exercise.pr.r, 0, 100) &&
    Array.isArray(exercise.cur) &&
    exercise.cur.every(isValidSet) &&
    Array.isArray(exercise.hist) &&
    exercise.hist.every(
        (h) =>
            isNumberInRange(h.date, 0, 4e12) &&
            isNumberInRange(h.top, 0, 1000) &&
            Array.isArray(h.sets) &&
            h.sets.every(isValidSet),
    );

const isValidData = (o) =>
    o &&
    (!o.log ||
        (Array.isArray(o.log) &&
            o.log.every(
                (l) =>
                    l &&
                    isNumberInRange(l.date, 0, 4e12) &&
                    isNumberInRange(l.start, 0, 4e12) &&
                    Array.isArray(l.ex),
            ))) &&
    (!o.off || Array.isArray(o.off)) &&
    typeof o == 'object' &&
    (o.db || o.ex) &&
    Object.values(o.db || {}).every(
        (exercise) =>
            isValidExercise(exercise) &&
            isNumberInRange(exercise.w, 0, 1000) &&
            Array.isArray(exercise.tg) &&
            exercise.tg.every((t) => isNumberInRange(t, 0, 100)),
    ) &&
    [...(o.old || []), ...(o.ex || [])].every(isValidExercise);

/**
 * Lê e valida os dados salvos; retorna null se ausentes ou inválidos.
 */
const readStoredData = (k) => {
    try {
        const o = JSON.parse(localStorage.getItem(k));
        return o && isValidData(o) ? o : null;
    } catch (e) {
        return null;
    }
};

/**
 * Guarda a versão atual antes de uma alteração destrutiva.
 */
const saveBackupCopy = () => {
    try {
        const v = localStorage.getItem(STORAGE_KEY);
        v && localStorage.setItem(BACKUP_KEY, v);
    } catch (e) { }
};

function saveData() {
    try {
        if (!canSave) throw 0;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        $('#sv').textContent = 'Dados salvos neste dispositivo';
    } catch (e) {
        $('#sv').textContent = 'Falha ao salvar';
        $('#err').textContent = 'Sem armazenamento: os dados serão perdidos ao fechar.';
    }
}

const showBackupMessage = (t) => ($('#msg').textContent = t);

const requestDataReplace = (o) => {
    pendingImport = o;
    $('#cf').showModal();
};

let pendingImport;

/* ---------- Treino e tela principal ---------- */
const buildExerciseConfig = (id) => {
    const [name, group, eq, inc, base_n, lo, hi, rest, rir] = EXERCISES[id],
        n =
            +(WORKOUTS[state.day] || '')
                .split(' ')
                .find((v) => v.split(':')[0] == id)
                ?.split(':')[1] || base_n;
    return {
        name,
        group,
        eq,
        inc,
        n,
        lo,
        hi,
        rest,
        rir,
        bw: eq == 'Peso corporal',
    };
};

const getWorkoutExerciseIds = () =>
    (WORKOUTS[state.day] || WORKOUTS.Push).split(' ').map((k) => k.split(':')[0]);

const getCurrentExerciseId = () => getWorkoutExerciseIds()[state.pos[state.day] || 0];

const getCurrentExercise = () => state.db[getCurrentExerciseId()];
/* aplica a ficha do dia sem tocar em cargas, PRs e histórico */

/**
 * Aplica a ficha do dia sem alterar cargas, PRs ou histórico.
 */
function applyWorkoutPlan(id) {
    const d = buildExerciseConfig(id),
        k = WORKOUTS[state.day].split(' ').find((v) => v.split(':')[0] == id),
        n = +k.split(':')[1] || d.n;
    if (!state.db[id]) {
        if (!d.bw) return;
        state.db[id] = {
            ...d,
            w: 0,
            pr: {
                w: 0,
                r: 0,
            },
            tg: Array(n).fill(d.lo),
            why: 'Registre o desempenho para gerar metas.',
            hist: [],
            cur: [],
        };
    }
    const exercise = state.db[id],
        changed = exercise.n != n || exercise.lo != d.lo || exercise.hi != d.hi;
    Object.assign(exercise, {
        name: d.name,
        group: d.group,
        n,
        lo: d.lo,
        hi: d.hi,
        rest: d.rest,
        rir: d.rir,
        bw: d.bw,
    });
    if (changed || !exercise.cur.length) {
        exercise.tg = Array.from(
            {
                length: n,
            },
            (_, i) => Math.min(d.hi, Math.max(d.lo, exercise.tg[i] ?? d.lo)),
        );
        if (!exercise.cur.some((c) => c.done)) {
            exercise.cur = createPendingSets(exercise);
            delete exercise.pend;
        }
    }
}
/* migra o formato anterior sem descartar nada */

const createPendingSets = (exercise) =>
    exercise.tg.map((r) => ({
        w: exercise.w,
        r,
        rir: 2,
        ok: true,
        done: false,
        t: 'e',
    }));

let activeView = 'treino';

function showView(v) {
    activeView = v;
    document
        .querySelectorAll('[data-v]')
        .forEach((e) => e.classList.toggle('on', e.dataset.v == v));
    document
        .querySelectorAll('[data-go]')
        .forEach((e) => e.setAttribute('aria-pressed', e.dataset.go == v));
}

/* sessão do treino atual; expira em 6 h ou ao trocar de divisão */
function getWorkoutSession() {
    if (!state.sess || state.sess.day != state.day || Date.now() - state.sess.start > 216e5)
        state.sess = {
            day: state.day,
            start: Date.now(),
            ex: {},
        };
    return state.sess;
}

function finishWorkout() {
    const q = state.sess,
        l = q && q.day == state.day ? Object.values(q.ex) : [];
    if (!l.length) return void ($('#err').textContent = 'Finalize ao menos um exercício.');
    const t = (k) => l.reduce((a, e) => a + e[k], 0),
        kpi = (v, n) => `<div><span class="big">${v}</span>${n}</div>`;
    $('#sum').innerHTML =
        `<p>${escapeHtml(q.day)}</p><div class="kpi">${kpi(l.length + '/' + getWorkoutExerciseIds().length, 'exercícios')}${kpi(Math.max(1, Math.round((Date.now() - q.start) / 6e4)) + ' min', 'duração')}${kpi(t('sets'), 'séries efetivas')}${kpi(t('reps'), 'repetições')}${kpi(t('vol') + ' kg', 'volume')}${kpi(t('pr'), 'novos PRs')}</div>
 <table><tr><th>Exercício<th>Carga<th>Reps</tr>${l.map((e) => `<tr><td>${escapeHtml(e.name)}${e.pr ? ' <b class="pr">PR</b>' : ''}<td>${e.top} kg<td>${e.reps}</tr>`).join('')}</table>`;
    (state.log = state.log || []).push({
        date: Date.now(),
        start: q.start,
        day: q.day,
        ex: l,
        rate: '',
        note: '',
    });
    $('#rate').value = $('#note').value = '';
    state.sess = null;
    state.pos[state.day] = 0;
    $('#end').showModal();
}
/* calendário */

function renderFocusMode() {
    $('#xw').textContent = 'Exportar ' + state.day;
    $('#wm').textContent = '';
    document.body.classList.toggle('focus', !!state.focus);
    $('#fm').textContent = state.focus ? 'Sair do modo treino' : 'Modo treino';
    $('#fm').setAttribute('aria-pressed', !!state.focus);
    const n = getWorkoutExerciseIds()[(state.pos[state.day] || 0) + 1];
    $('#nx').textContent = n ? 'Próximo: ' + EXERCISES[n][0] : 'Último exercício';
}

const applyTheme = () => document.documentElement.classList.toggle('light', !!state.light);

function renderApp() {
    getWorkoutExerciseIds().forEach(applyWorkoutPlan);
    applyTheme();
    renderCalendar();
    renderFocusMode();
    $('#week').innerHTML = renderWeeklySummary();
    renderProgressView();
    renderNextLoadBanner();
    const exercise = getCurrentExercise(),
        d = buildExerciseConfig(getCurrentExerciseId());
    $('#tabs').innerHTML = Object.keys(WORKOUTS)
        .map((k) => `<button data-day="${k}" aria-pressed="${k == state.day}">${k}</button>`)
        .join('');
    getWorkoutExerciseIds().forEach(applyWorkoutPlan);
    $('#list').innerHTML = getWorkoutExerciseIds()
        .map((id, i) => {
            const y = state.db[id],
                e = buildExerciseConfig(id);
            return `${i && EXERCISES[getWorkoutExerciseIds()[i - 1]][1] == e.group ? '' : `<li class="grp">${e.group}</li>`}<li><button data-pos="${i}" aria-pressed="${id == getCurrentExerciseId()}">${i + 1}. ${e.name}${y && y.cur.some((c) => c.done) ? ` (${y.cur.filter((c) => c.done).length}/${y.cur.length})` : ''}</button></li>`;
        })
        .join('');
    $('#ls').textContent =
        `Exercício ${getWorkoutExerciseIds().indexOf(getCurrentExerciseId()) + 1} de ${getWorkoutExerciseIds().length}`;
    $('#log').hidden = $('#ana').hidden = !exercise;
    const on = getWorkoutExerciseIds().some((id) => state.db[id]?.cur.some((c) => c.done));
    $('#st').textContent = on ? 'Treino ativo' : 'Aguardando';
    $('#st').classList.toggle('on', on);
    if (!exercise) {
        $('#info').innerHTML =
            `<h2>${d.name}</h2><p>Informe o PR para calcular carga e metas.</p><button class="p" id="pr">Informar PR</button> <button data-how="${getCurrentExerciseId()}">Como executar</button>`;
        return;
    }
    const p = exercise.pend;
    const open = [...document.querySelectorAll('.set[open]')].map((d) => d.dataset.i),
        un = exercise.eq == 'Halteres';
    $('#info').innerHTML =
        `<h2>${escapeHtml(exercise.name)}</h2><div class="big">${exercise.bw ? 'Peso corporal' : exercise.w + ' kg'}<small>${un ? `por halter (${roundWeight(exercise.w * 2)} kg total)` : exercise.bw ? '' : 'total'}</small></div>
 <p>${exercise.n} séries. Descanso ${getRestSeconds(exercise)} s. RIR ${exercise.rir}+.<br>Próxima: ${exercise.tg.every((t) => t >= exercise.hi) ? `subir para ${roundWeight(exercise.w + exercise.inc)} kg` : `somar reps até ${exercise.n}×${exercise.hi}, depois ${roundWeight(exercise.w + exercise.inc)} kg`}.</p><p><button data-how="${getCurrentExerciseId()}">Como executar</button></p><p><small>${exercise.cur.filter((c) => c.done).length} de ${exercise.cur.length} séries.${exercise.hist.length
            ? ` Última vez (${formatDate(exercise.hist.at(-1).date)}): ${exercise.hist
                .at(-1)
                .sets.map((c) => c.w + '×' + c.r)
                .join(', ')}.`
            : ''
        }</small></p><details><summary>Detalhes</summary><small>${escapeHtml(exercise.group)}. PR: ${exercise.pr.w} kg${un ? ' por halter' : ''} × ${exercise.pr.r} repetições. Faixa ${exercise.lo}–${exercise.hi}.</small><p><button id="pr">Atualizar PR</button></p></details>`;
    $('#log').innerHTML =
        '' +
        exercise.cur
            .map(
                (
                    s,
                    i,
                ) => `<details class="set" data-i="${i}" ${open.includes('' + i) ? 'open' : ''}><summary><span>${{
                        a: 'Aquec.',
                        p: 'Aprox.',
                        e: 'Série',
                    }[s.t || 'e']
                    } ${i + 1}</span><b>${s.w} kg × ${(s.t || 'e') == 'e' ? (exercise.tg[exercise.cur.slice(0, i).filter((c) => (c.t || 'e') == 'e').length] ?? exercise.lo) : s.r}</b><button class="pill ${s.done ? 'on' : ''}" data-done>${s.done ? 'Concluída' : i == exercise.cur.findIndex((c) => !c.done) ? 'Próxima' : 'Pendente'}</button></summary><div class="fields">
 <label class="ck">Tipo<select data-k="t">${[
                        ['a', 'Aquecimento'],
                        ['p', 'Aproximação'],
                        ['e', 'Efetiva'],
                    ]
                        .map(
                            (o) =>
                                `<option value="${o[0]}" ${o[0] == (s.t || 'e') ? 'selected' : ''}>${o[1]}</option>`,
                        )
                        .join('')}</select></label>
  <label>Kg${un ? '/halter' : ''}<input data-k="w" type="number" step="any" min="0" value="${s.w}"></label><label>Reps<input data-k="r" type="number" min="0" max="100" value="${s.r}"></label><label>RIR<input data-k="rir" type="number" min="0" max="10" value="${s.rir}"></label><label class="ck"><input type="checkbox" data-k="ok" ${s.ok ? 'checked' : ''}> Boa execução</label><button data-step="-1" aria-label="Diminuir carga">− carga</button><button data-step="1" aria-label="Aumentar carga">+ carga</button><button data-copy ${i ? '' : 'disabled'}>Copiar anterior</button><button data-dup>Duplicar</button><button data-rm ${exercise.cur.length < 2 ? 'disabled' : ''}>Remover série</button></div></details>`,
            )
            .join('') +
        '<div class="row"><button id="rep">Repetir carga anterior</button><button id="more">Adicionar série</button><button class="p" id="fin">Finalizar exercício</button></div>';
    $('#ana').innerHTML =
        `<details><summary>Por que essa meta?</summary><small>${escapeHtml(exercise.why)}</small></details>
 ${p ? `<h2>Próximo treino</h2><p>${escapeHtml(p.why)}</p><label>Carga (kg${un ? ' por halter' : ''})<input id="nw" type="number" step="any" min="0.5" value="${p.w}"></label><p>Metas: ${p.tg.join(' / ')}</p><div class="row"><button class="p" id="acc">Aceitar</button><button id="ign">Manter atual</button></div>` : ''}`;
}

/* ---------- Progressão de cargas ---------- */
const getWorkingSets = (a) => a.filter((c) => (c.t || 'e') == 'e' && c.w >= 0 && c.r > 0);

const getBestOneRepMax = (a) => a.reduce((m, c) => Math.max(m, estimateOneRepMax(c.w, c.r)), 0);

const sumReps = (a) => a.reduce((m, c) => m + c.r, 0);

const calculateVolume = (a, eq) =>
    Math.round(a.reduce((m, c) => m + c.w * c.r, 0) * (eq == 'Halteres' ? 2 : 1));

const getRestSeconds = (exercise) =>
    exercise.rest ||
    (exercise.lo <= 6 ? 180 : exercise.lo <= 8 ? 120 : exercise.lo >= 12 ? 60 : 90);

/**
 * Carga de trabalho: a mais repetida entre as que atingem o mínimo de reps.
 */
function findBaseWeight(exercise, a) {
    const ok = a.filter((c) => c.r >= exercise.lo),
        p = ok.length ? ok : a,
        n = (w) => p.filter((c) => c.w == w).length;
    return p.map((c) => c.w).sort((u, v) => n(v) - n(u) || v - u)[0];
}

/* progressão dupla */

/**
 * Progressão dupla: soma repetições na mesma carga; aumenta o peso só quando todas as séries efetivas atingem o topo da faixa com boa execução e RIR mínimo. Apenas sugere.
 */
function suggestProgression(exercise, all) {
    const sets = getWorkingSets(all),
        w = findBaseWeight(exercise, sets),
        top = sets.filter((c) => c.w == w),
        prev = exercise.hist.at(-1),
        pe = prev ? getWorkingSets(prev.sets) : [];
    let note = new Set(sets.map((c) => c.w)).size > 1 ? `Cargas diferentes: base ${w} kg. ` : '';
    if (pe.length) {
        const d = (getBestOneRepMax(sets) / getBestOneRepMax(pe) - 1) * 100;
        note += `Força estimada ${d >= 0 ? '+' : ''}${d.toFixed(1)}% e ${sumReps(sets) - sumReps(pe) >= 0 ? '+' : ''}${sumReps(sets) - sumReps(pe)} reps vs. anterior. `;
    }
    const out = (nw, tg, why) => ({
        w: nw,
        tg,
        why: note + why,
    });
    if (exercise.bw && top.length >= exercise.n && top.every((c) => c.r >= exercise.hi && c.ok))
        return out(w, Array(exercise.n).fill(exercise.hi), 'Topo da faixa: dificulte a variação.');
    if (
        top.length >= exercise.n &&
        top.every((c) => c.r >= exercise.hi && c.ok && c.rir >= exercise.rir)
    )
        return out(
            roundWeight(w + exercise.inc),
            Array(exercise.n).fill(exercise.lo),
            `Aumentar: ${top.length} séries com ${exercise.hi}+ reps, boa execução e RIR ≥ ${exercise.rir}.`,
        );
    const low = (a) => a.length && a.filter((c) => c.w == w)[0]?.r < exercise.lo;
    if (w > exercise.inc && (top.every((c) => c.r < exercise.lo) || (low(top) && low(pe))))
        return out(
            roundWeight(w - exercise.inc),
            Array(exercise.n).fill(exercise.lo),
            `Reduzir: abaixo de ${exercise.lo} reps.`,
        );
    const tg = Array.from(
        {
            length: exercise.n,
        },
        (_, i) => {
            const c = top[i];
            return c
                ? Math.max(exercise.lo, Math.min(exercise.hi, c.r + (c.ok && c.rir > 0 ? 1 : 0)))
                : exercise.lo;
        },
    );
    return out(
        w,
        tg,
        top.length < exercise.n
            ? `Manter: só ${top.length} de ${exercise.n} séries efetivas nesta carga.`
            : top.some((c) => !c.ok)
                ? 'Manter: corrigir a execução antes de progredir.'
                : top.some((c) => c.rir < exercise.rir)
                    ? 'Manter: esforço alto, consolidar antes do peso.'
                    : 'Manter: somar repetições antes do peso.',
    );
}

function renderNextLoadBanner() {
    const exercise = state.db[state.last],
        p = exercise?.pend,
        end = state.last == getWorkoutExerciseIds().at(-1);
    $('#next').innerHTML =
        p && (state.last != getCurrentExerciseId() || end)
            ? `<b>${end ? 'Treino concluído. ' : ''}${exercise.name} salvo</b><p>${escapeHtml(p.why)}<br>Próximas metas: ${p.tg.join(' / ')}</p><label>Próxima carga (kg)<input id="lw" type="number" step="any" min="0.5" value="${p.w}"></label><div class="row"><button class="p" data-a="ok">Aceitar</button><button data-a="no">Manter atual</button></div>`
            : '';
}

function resolveSuggestion(exercise, ok, w) {
    if (ok) {
        if (!(w > 0 || (exercise.bw && w == 0))) return;
        exercise.w = w;
        exercise.tg = exercise.pend.tg;
        exercise.why = exercise.pend.why;
        exercise.cur = createPendingSets(exercise);
    }
    delete exercise.pend;
    saveData();
    renderApp();
}
/* sessão do treino atual; expira em 6 h ou ao trocar de divisão */

/* ---------- Registro de PR ---------- */
const recordForm = $('#f');

const recordFields = recordForm.elements;

/* ---------- Cronômetro de descanso ---------- */
/* cronômetro baseado em timestamp; bipe pré-agendado toca em segundo plano */
let audioContext;
/* 3 bipes pré-agendados; 'playback' toca mesmo no modo silencioso (Safari 16.4+) */

let alarmOscillator;
/* 3 bipes pré-agendados; 'playback' toca mesmo no modo silencioso (Safari 16.4+) */

/**
 * Pré-agenda o alarme no AudioContext.
 */
function scheduleAlarm(sec) {
    try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
        audioContext = audioContext || new AudioContext();
        audioContext.resume();
        cancelAlarm();
        alarmOscillator = audioContext.createOscillator();
        const g = audioContext.createGain(),
            t = audioContext.currentTime + sec;
        g.gain.setValueAtTime(0, audioContext.currentTime);
        for (let i = 0; i < 3; i++) {
            g.gain.setValueAtTime(0.8, t + i * 0.6);
            g.gain.setValueAtTime(0, t + i * 0.6 + 0.4);
        }
        alarmOscillator.type = 'square';
        alarmOscillator.frequency.value = 880;
        alarmOscillator.connect(g).connect(audioContext.destination);
        alarmOscillator.start();
        alarmOscillator.stop(t + 1.8);
    } catch (e) { }
}

function cancelAlarm() {
    try {
        alarmOscillator && alarmOscillator.stop();
    } catch (e) { }
}

let wakeLock;

const keepScreenAwake = async () => {
    try {
        wakeLock = await navigator.wakeLock.request('screen');
    } catch (e) { }
};

function startRestTimer(sec) {
    if (!(state.left > 0)) state.total = sec;
    keepScreenAwake();
    state.end = Date.now() + sec * 1000;
    state.left = 0;
    scheduleAlarm(sec);
    saveData();
    updateRestTimer();
}

const getRestDuration = () =>
    state.rec ? buildExerciseConfig(getCurrentExerciseId()).rest : state.rest;

/**
 * Recalcula pelo horário final, por isso não atrasa em segundo plano.
 */
function updateRestTimer() {
    $('#tp').style.setProperty(
        '--p',
        $('#timer').classList.contains('done')
            ? 0
            : state.end || state.left
                ? Math.min(
                    1,
                    Math.max(
                        0,
                        (state.end ? (state.end - Date.now()) / 1000 : state.left) /
                        (state.total || 1),
                    ),
                )
                : 1,
    );
    let s = state.end
        ? Math.ceil((state.end - Date.now()) / 1000)
        : state.left || getRestDuration(),
        over = false;
    if (state.end && s <= 0) {
        wakeLock?.release().catch(() => { });
        state.end = 0;
        state.left = 0;
        over = true;
        s = 0;
        saveData();
        navigator.vibrate && navigator.vibrate([400, 200, 400, 200, 400]);
    }
    const txt = String((s / 60) | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    if (over || $('#time').dataset.over != '1' || state.end) {
        $('#time').textContent = txt;
        $('#time').dataset.over = over ? '1' : '';
    }
    if (over) $('#timer').classList.add('done');
    else if (state.end) $('#timer').classList.remove('done');
    $('#go').textContent = state.end ? 'Pausar' : 'Iniciar';
    document.title = state.end ? txt + ' descanso' : over ? 'Descanso terminado' : document.title;
}

/* ---------- Calendário e histórico ---------- */
const renderArchivedExercises = () =>
    state.old.length
        ? '<details><summary>Exercícios anteriores</summary>' +
        state.old
            .map(
                (o) =>
                    `<p><b>${escapeHtml(o.name)}</b>. PR ${o.pr.w} kg × ${o.pr.r}<br>${o.hist.map((h) => new Date(h.date).toLocaleDateString('pt-BR') + ': ' + h.sets.map((c) => c.r + '×' + c.w).join(', ')).join('<br>')}</p>`,
            )
            .join('') +
        '</details>'
        : '';

/* calendário */
let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

let selectedDate = '';

function groupSetsByDate() {
    const m = {};
    for (const exercise of [...Object.values(state.db), ...state.old])
        for (const h of exercise.hist)
            (m[formatDate(h.date)] = m[formatDate(h.date)] || []).push(
                `${exercise.name}: ${getWorkingSets(h.sets)
                    .map((c) => c.w + '×' + c.r)
                    .join(', ')}`,
            );
    return m;
}

function renderCalendar() {
    const t = groupSetsByDate(),
        y = calendarMonth.getFullYear(),
        m = calendarMonth.getMonth(),
        off = state.off || [],
        n = new Date(y, m + 1, 0).getDate(),
        first = calendarMonth.getDay();
    let h = [...'DSTQQSS'].map((d) => `<b>${d}</b>`).join('') + '<span></span>'.repeat(first),
        total = 0;
    const wk = {};
    for (let d = 1; d <= n; d++) {
        const k = formatDate(new Date(y, m, d)),
            c = t[k] ? 't' : off.includes(k) ? 'o' : '';
        if (t[k]) {
            total++;
            const w = Math.ceil((d + first) / 7);
            wk[w] = (wk[w] || 0) + 1;
        }
        h += `<button class="${c}" data-d="${k}" aria-label="${k} ${c == 't' ? 'treino' : c == 'o' ? 'descanso' : 'sem registro'}">${d}${c == 't' ? '<br>●' : c == 'o' ? '<br>D' : ''}</button>`;
    }
    $('#cal').innerHTML = h;
    $('#mon').textContent = calendarMonth.toLocaleDateString('pt-BR', {
        month: 'long',
        year: 'numeric',
    });
    $('#cs').textContent =
        `${total} dia(s) de treino no mês. Por semana: ${Object.values(wk).join(', ') || '0'}. ● treino, D descanso, vazio sem registro.`;
    const logs = (state.log || []).filter((l) => formatDate(l.date) == selectedDate),
        hm = (v) =>
            new Date(v).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
            });
    $('#cd').innerHTML = !selectedDate
        ? ''
        : `<p><b>${selectedDate}</b></p>` +
        logs
            .map(
                (l) =>
                    `<p>${escapeHtml(l.day)}: ${hm(l.start)} às ${hm(l.date)}${l.rate ? ', ' + escapeHtml(l.rate) : ''}<br>${escapeHtml(l.note || '')}</p>`,
            )
            .join('') +
        (t[selectedDate]
            ? t[selectedDate].map((v) => `<p>${escapeHtml(v)}</p>`).join('')
            : `<button data-off>${off.includes(selectedDate) ? 'Desmarcar' : 'Marcar'} descanso</button>`);
}

/* ---------- Evolução e gráficos ---------- */
function renderLoadComparison(exercise, h) {
    const m = Math.max(...h.map((v) => v.top)),
        n = Math.min(...h.map((v) => v.top)),
        a = h[0].top,
        z = h.at(-1).top,
        d = roundWeight(z - a);
    return (
        `<p><b>Carga: ${a} → ${z} kg</b> (${d >= 0 ? '+' : ''}${d} kg, ${a ? ((d / a) * 100).toFixed(1) : 0}%)</p><small>Barras em escala ampliada para destacar diferenças.</small>` +
        h
            .map((v, i) => {
                const q = i ? roundWeight(v.top - h[i - 1].top) : 0;
                return `<div class="cmp"><span>${formatDate(v.date).slice(0, 5)}</span><div><i style="width:${m > n ? 30 + (70 * (v.top - n)) / (m - n) : 100}%"></i></div><span><b>${v.top} kg</b> <em class="${q > 0 ? 'up' : q < 0 ? 'down' : ''}">${q > 0 ? '▲ +' + q : q < 0 ? '▼ ' + q : i ? '=' : ''}</em><br>${sumReps(getWorkingSets(v.sets))} reps</span></div>`;
            })
            .join('')
    );
}

function renderExerciseHistory(exercise) {
    const h = exercise.hist.filter((v) => getWorkingSets(v.sets).length).slice(-10);
    if (!h.length) return '<p>Sem treinos registrados.</p>';
    const all = exercise.hist.flatMap((v) => getWorkingSets(v.sets)),
        b = all.reduce((a, c) =>
            estimateOneRepMax(c.w, c.r) > estimateOneRepMax(a.w, a.r) ? c : a,
        );
    const rm = exercise.hist
        .map((v) =>
            Math.max(
                0,
                ...getWorkingSets(v.sets)
                    .filter((c) => c.r <= 12)
                    .map((c) => estimateOneRepMax(c.w, c.r)),
            ),
        )
        .filter(Boolean),
        stall = rm.length >= 4 && Math.max(...rm.slice(-3)) <= Math.max(...rm.slice(0, -3));
    return (
        (stall
            ? '<p class="pr"><b>Desempenho sem avanço nas últimas 3 sessões.</b> Considere revisar execução, recuperação e estratégia.</p>'
            : '') +
        (rm.length
            ? `<p>1RM estimado (Epley, séries até 12 reps): último ${rm.at(-1).toFixed(1)} kg, melhor ${Math.max(...rm).toFixed(1)} kg. É uma estimativa, não um teste.</p>`
            : '') +
        `<p>Melhor desempenho: ${b.w} kg × ${b.r}</p>` +
        renderLoadComparison(exercise, h) +
        `<table><tr><th>Data<th>Séries efetivas<th>Volume</tr>${exercise.hist
            .slice()
            .reverse()
            .map(
                (v) =>
                    `<tr><td>${formatDate(v.date)}${v.pr ? ' <b class="pr">PR</b>' : ''}<td>${getWorkingSets(
                        v.sets,
                    )
                        .map((c) => c.w + '×' + c.r)
                        .join(
                            ', ',
                        )}<td>${calculateVolume(getWorkingSets(v.sets), exercise.eq)}</tr>`,
            )
            .join('')}</table>` +
        (exercise.prs?.length
            ? `<p>Histórico de PRs: ${exercise.prs.map((q) => `${q.w}×${q.r} (${formatDate(q.date)})`).join(', ')}</p>`
            : '')
    );
}

function renderWeeklySummary() {
    const now = Date.now(),
        W7 = 6048e5,
        wk = [0, 0, 0, 0],
        days = new Set();
    let sets = 0,
        prs = 0;
    for (const exercise of [...Object.values(state.db), ...state.old])
        for (const h of exercise.hist) {
            const a = Math.floor((now - h.date) / W7);
            if (a < 0 || a > 3) continue;
            const e = getWorkingSets(h.sets);
            wk[3 - a] += calculateVolume(e, exercise.eq);
            if (!a) {
                days.add(formatDate(h.date));
                sets += e.length;
                prs += h.pr ? 1 : 0;
            }
        }
    const m = Math.max(...wk, 1);
    return `<h2>Resumo semanal</h2><p>Últimos 7 dias: ${days.size} dia(s), ${sets} séries efetivas, ${wk[3]} kg de volume, ${prs} PR(s).</p><p>Volume nas últimas 4 semanas (kg)</p><div class="bars">${wk.map((v) => `<i style="height:${Math.max(12, (v / m) * 100)}%">${v}</i>`).join('')}</div>`;
}

function renderProgressView() {
    const l = Object.keys(state.db).filter((k) => state.db[k].hist.length),
        k = l.includes(state.hx)
            ? state.hx
            : l.includes(getCurrentExerciseId())
                ? getCurrentExerciseId()
                : l[0];
    $('#hx').innerHTML =
        l.map((i) => `<option value="${i}">${EXERCISES[i][0]}</option>`).join('') ||
        '<option>Sem treinos</option>';
    if (k) $('#hx').value = k;
    $('#hist').innerHTML =
        (k
            ? renderExerciseHistory(state.db[k])
            : '<p>Finalize um exercício para ver a evolução.</p>') + renderArchivedExercises();
}

/* ---------- Biblioteca ---------- */
function renderExerciseLibrary() {
    const n = (t) =>
        t
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase(),
        q = n($('#q').value),
        g = {};
    for (const id in EXERCISE_GUIDE)
        if (n(EXERCISES[id][0]).includes(q))
            (g[EXERCISE_GUIDE[id][0]] = g[EXERCISE_GUIDE[id][0]] || []).push(id);
    $('#lib').innerHTML =
        Object.entries(g)
            .map(
                ([k, v]) =>
                    `<h3>${k}</h3>` +
                    v
                        .map(
                            (id) =>
                                `<button data-how="${id}">${EXERCISES[id][0]}<small>${EXERCISE_GUIDE[id][1]}</small></button>`,
                        )
                        .join(''),
            )
            .join('') || '<p>Nenhum exercício encontrado.</p>';
}

/* ---------- GIFs ---------- */
let requestedGifKey;
/* associação por exerciseId: o nome exibido não interfere */

const getMediaId = (k) => {
    const u = state.gif?.[k];
    return /^[A-Za-z0-9]{7}$/.test(u) ? u : EXERCISE_MEDIA[k]?.[0];
};

const getGifUrl = (i) => `https://static.exercisedb.dev/media/${i}.gif`;

const loadImage = (u, n = 2) =>
    new Promise((res) => {
        const img = new Image(),
            t = setTimeout(() => end(null), 12000),
            end = (v) => {
                clearTimeout(t);
                img.onload = img.onerror = null;
                v || n < 2 ? res(v) : setTimeout(() => loadImage(u, 1).then(res), 800);
            };
        img.onload = () => end(img);
        img.onerror = () => end(null);
        img.src = u;
    });

const getGifErrorMessage = () =>
    /claude/.test(location.hostname)
        ? 'O link do Claude bloqueia conteúdo externo. Use o app publicado fora dele.'
        : !navigator.onLine
            ? 'Sem conexão. Tente de novo quando voltar.'
            : 'O GIF não carregou (falha temporária ou endereço inválido).';

/**
 * Busca por exerciseId; o nome exibido não interfere.
 */
async function renderExerciseGif(k) {
    requestedGifKey = k;
    const box = $('#gif'),
        id = getMediaId(k),
        c = MEDIA_CANDIDATES[k];
    const pick = c
        ? `<p>${id ? 'Escolha feita por você.' : 'Sem correspondência confiável. Veja os candidatos e escolha só se o movimento for o mesmo.'}</p>` +
        c.map(([i, n]) => `<button data-try="${i}">Ver: ${escapeHtml(n)}</button>`).join('')
        : '';
    if (!id) return void (box.innerHTML = pick || '<p>Demonstração ainda não disponível.</p>');
    box.textContent = 'Carregando demonstração...';
    await showGifById(k, id, pick);
}

async function showGifById(k, id, extra) {
    const img = await loadImage(getGifUrl(id)),
        box = $('#gif');
    if (requestedGifKey != k) return;
    if (!img) {
        box.innerHTML =
            `<p>${getGifErrorMessage()}</p><button data-again>Tentar de novo</button>` + extra;
        return;
    }
    img.alt = 'Demonstração: ' + EXERCISES[k][0];
    box.replaceChildren(img);
    box.insertAdjacentHTML(
        'beforeend',
        '<small>Exercise data by AscendAPI (ExerciseDB V1) - ascendapi.com</small>' + extra,
    );
}

/* ---------- Exportação para Excel ---------- */
/**
 * Gera o .xlsx. Sem filtro, inclui a aba "Dados" usada na importação.
 */
async function exportToExcel(only, out) {
    const say = (t) => ($(out).textContent = t);
    if (!window.XLSX) return say('Biblioteca Excel não carregou. Verifique a conexão.');
    const rows = [],
        prs = [];
    for (const exercise of only
        ? only.map((id) => state.db[id]).filter(Boolean)
        : [...Object.values(state.db), ...state.old]) {
        const add = (sets, date, status) =>
            sets.forEach((c, i) =>
                rows.push({
                    Data: formatDate(date),
                    Exercício: exercise.name,
                    Grupo: exercise.group,
                    Status: status,
                    Série: i + 1,
                    Tipo: {
                        a: 'Aquecimento',
                        p: 'Aproximação',
                        e: 'Efetiva',
                    }[c.t || 'e'],
                    'Carga (kg)': c.w,
                    Repetições: c.r,
                    RIR: c.rir,
                    'Boa execução': c.ok ? 'Sim' : 'Não',
                    'Volume (kg)': calculateVolume([c], exercise.eq),
                    Equipamento: exercise.eq,
                }),
            );
        exercise.hist.forEach((h) => add(h.sets, h.date, 'Finalizado'));
        add(
            exercise.cur.filter((c) => c.done),
            Date.now(),
            'Em andamento',
        );
        prs.push({
            Exercício: exercise.name,
            'PR (kg)': exercise.pr.w,
            Repetições: exercise.pr.r,
            'Carga atual (kg)': exercise.w,
            Metas: exercise.tg.join(' / '),
        });
    }
    if (!prs.length) return say('Nada para exportar.');
    const wb = XLSX.utils.book_new(),
        sheet = (name, data, head) => {
            const ws = XLSX.utils.json_to_sheet(data, {
                header: head,
            });
            ws['!cols'] = head.map((h, i) => ({
                wch: i == 1 || h == 'Exercício' ? 32 : 16,
            }));
            XLSX.utils.book_append_sheet(wb, ws, name);
        };
    sheet('Treinos', rows, [
        'Data',
        'Exercício',
        'Grupo',
        'Status',
        'Série',
        'Tipo',
        'Carga (kg)',
        'Repetições',
        'RIR',
        'Boa execução',
        'Volume (kg)',
        'Equipamento',
    ]);
    sheet('PRs', prs, ['Exercício', 'PR (kg)', 'Repetições', 'Carga atual (kg)', 'Metas']);
    if (!only)
        XLSX.utils.book_append_sheet(
            wb,
            XLSX.utils.aoa_to_sheet(
                JSON.stringify(state)
                    .match(/[\s\S]{1,30000}/g)
                    .map((t) => [t]),
            ),
            'Dados',
        );
    const filename = `trainly-${only ? state.day.replace(/\s/g, '-') + '-' : ''}${new Date().toISOString().slice(0, 10)}.xlsx`;
    try {
        const d = window.claude?.use && (await claude.use('downloads'));
        if (d)
            await d.save({
                filename,
                data: XLSX.write(wb, {
                    type: 'array',
                    bookType: 'xlsx',
                }),
            });
        else XLSX.writeFile(wb, filename);
        say('Excel gerado. Halteres: carga por mão.');
    } catch (e) {
        say('Download cancelado ou bloqueado.');
    }
}

/* ---------- Inicialização e eventos ---------- */
try {
    const raw = localStorage.getItem(STORAGE_KEY),
        o = readStoredData(STORAGE_KEY) || readStoredData(BACKUP_KEY);
    if (raw && !readStoredData(STORAGE_KEY)) localStorage.setItem(STORAGE_KEY + '-corrompido', raw);
    if (o) Object.assign(state, o);
} catch (e) {
    canSave = false;
}

navigator.storage?.persist?.();

try {
    const v = localStorage.getItem(STORAGE_KEY);
    v && !localStorage.getItem(STORAGE_KEY + '-v2') && localStorage.setItem(STORAGE_KEY + '-v2', v);
} catch (e) { }

/* migra o formato anterior sem descartar nada */
if (state.ex) {
    try {
        localStorage.setItem(STORAGE_KEY + '-v1', localStorage.getItem(STORAGE_KEY));
    } catch (e) { }
    const norm = (t) =>
        t
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    for (const o of state.ex) {
        const id = Object.keys(EXERCISES).find(
            (k) => norm(EXERCISES[k][0]) == norm(o.name) && EXERCISES[k][2] == o.eq,
        );
        if (!id || state.db[id]) {
            state.old.push(o);
            continue;
        }
        const exercise = {
            ...o,
            ...buildExerciseConfig(id),
            inc: o.inc,
        };
        exercise.tg = Array.from(
            {
                length: exercise.n,
            },
            (_, i) => Math.min(exercise.hi, Math.max(exercise.lo, o.tg[i] ?? exercise.lo)),
        );
        if (!exercise.cur.some((c) => c.done) || !exercise.cur.length)
            exercise.cur = exercise.tg.map((r) => ({
                w: exercise.w,
                r,
                rir: 2,
                ok: true,
                done: false,
            }));
        delete exercise.pend;
        state.db[id] = exercise;
    }
    delete state.ex;
    delete state.sel;
    saveData();
}

$('#log').oninput = (e) => {
    const k = e.target.dataset.k;
    if (!k) return;
    const s = getCurrentExercise().cur[e.target.closest('.set').dataset.i],
        max = {
            w: 1000,
            r: 100,
            rir: 10,
        }[k];
    s[k] =
        k == 'ok'
            ? e.target.checked
            : k == 't'
                ? e.target.value
                : Math.min(max, Math.max(0, +e.target.value || 0));
    saveData();
};

$('#log').onchange = (e) => {
    const k = e.target.dataset.k;
    if (k == 't') return renderApp();
    if (k == 'w' || k == 'r') {
        const d = e.target.closest('.set'),
            c = getCurrentExercise().cur[d.dataset.i],
            b = d.querySelector('summary b');
        b.textContent = b.textContent.replace(
            /^[\d.]+ kg × \d+/,
            `${c.w} kg × ${(c.t || 'e') == 'e' ? b.textContent.split('× ')[1] : c.r}`,
        );
    }
};

$('#log').onclick = (e) => {
    const exercise = getCurrentExercise(),
        t = e.target;
    if (t.hasAttribute('data-done')) {
        e.preventDefault();
        const s = exercise.cur[t.closest('.set').dataset.i];
        if (!s.done && !(s.r > 0 && (s.w > 0 || exercise.bw)))
            return void ($('#err').textContent = 'Informe carga e reps.');
        s.done = !s.done;
        $('#err').textContent = '';
        if (s.done) getWorkoutSession();
        if (s.done && state.auto)
            startRestTimer(
                state.rec ? ((s.t || 'e') == 'e' ? getRestSeconds(exercise) : 60) : state.rest,
            );
    } else if (t.dataset.step) {
        const c = exercise.cur[t.closest('.set').dataset.i];
        c.w = roundWeight(Math.min(1000, Math.max(0, c.w + exercise.inc * t.dataset.step)));
    } else if (t.hasAttribute('data-copy')) {
        const i = +t.closest('.set').dataset.i,
            q = exercise.cur[i - 1];
        Object.assign(exercise.cur[i], {
            w: q.w,
            r: q.r,
            rir: q.rir,
        });
    } else if (t.hasAttribute('data-dup')) {
        const i = +t.closest('.set').dataset.i;
        exercise.cur.splice(i + 1, 0, {
            ...exercise.cur[i],
            done: false,
        });
    } else if (t.hasAttribute('data-rm')) {
        if (exercise.cur.length < 2) return;
        exercise.cur.splice(t.closest('.set').dataset.i, 1);
    } else if (t.id == 'rep') {
        const h = getWorkingSets(exercise.hist.at(-1)?.sets || []);
        if (!h.length) return void ($('#err').textContent = 'Sem treino anterior.');
        const w = h.at(-1).w;
        exercise.cur.forEach((c) => {
            if (!c.done && (c.t || 'e') == 'e') c.w = w;
        });
    } else if (t.id == 'more')
        exercise.cur.push({
            ...exercise.cur.at(-1),
            done: false,
        });
    else if (t.id == 'fin') {
        const sets = exercise.cur
            .filter((c) => c.done && c.r > 0 && (c.w > 0 || exercise.bw))
            .map((c) => ({
                ...c,
            }));
        if (!getWorkingSets(sets).length)
            return void ($('#err').textContent = 'Conclua ao menos uma série efetiva.');
        saveBackupCopy();
        let pr = false;
        for (const c of getWorkingSets(sets))
            if (c.ok && (c.w > exercise.pr.w || (c.w == exercise.pr.w && c.r > exercise.pr.r))) {
                exercise.pr = {
                    w: c.w,
                    r: c.r,
                };
                pr = true;
            }
        if (pr)
            (exercise.prs = exercise.prs || []).push({
                ...exercise.pr,
                date: Date.now(),
            });
        exercise.pend = suggestProgression(exercise, sets);
        exercise.hist.push({
            date: Date.now(),
            sets,
            pr,
            top: findBaseWeight(exercise, getWorkingSets(sets)),
        });
        exercise.cur = createPendingSets(exercise);
        $('#err').textContent = '';
        const e = getWorkingSets(sets);
        getWorkoutSession().ex[getCurrentExerciseId()] = {
            name: exercise.name,
            top: findBaseWeight(exercise, e),
            sets: e.length,
            reps: sumReps(e),
            vol: calculateVolume(e, exercise.eq),
            pr: pr ? 1 : 0,
        };
        state.last = getCurrentExerciseId();
        const n = state.pos[state.day] || 0;
        if (n < getWorkoutExerciseIds().length - 1) {
            state.pos[state.day] = n + 1;
            scrollTo(0, 0);
        } else finishWorkout();
    } else return;
    saveData();
    renderApp();
};

$('#ana').onclick = (e) => {
    const id = e.target.id;
    if (id == 'acc' || id == 'ign')
        resolveSuggestion(getCurrentExercise(), id == 'acc', +$('#nw').value);
};

$('#next').onclick = (e) => {
    const a = e.target.dataset.a;
    if (a) resolveSuggestion(state.db[state.last], a == 'ok', +$('#lw').value);
};

$('#endw').onclick = () => {
    $('#err').textContent = '';
    const exercise = getCurrentExercise();
    if (exercise && getWorkingSets(exercise.cur.filter((c) => c.done)).length) $('#fin').click();
    if (!$('#end').open) {
        finishWorkout();
        saveData();
        renderApp();
    }
};

$('#eok').onclick = () => $('#end').close();

$('#end').onclose = () => {
    const l = state.log?.at(-1);
    if (!l) return;
    l.rate = $('#rate').value;
    l.note = $('#note').value.trim();
    saveData();
    renderCalendar();
};

$('#fm').onclick = () => {
    state.focus = !state.focus;
    if (state.focus) showView('treino');
    saveData();
    renderFocusMode();
    scrollTo(0, 0);
};

document.addEventListener('click', (e) => {
    const d = e.target.closest?.('button')?.dataset;
    if (!d) return;
    if (d.m) {
        calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + +d.m, 1);
        selectedDate = '';
        renderCalendar();
    } else if (d.d) {
        selectedDate = d.d;
        renderCalendar();
    } else if ('off' in d) {
        const o = (state.off = state.off || []);
        o.includes(selectedDate) ? o.splice(o.indexOf(selectedDate), 1) : o.push(selectedDate);
        saveData();
        renderCalendar();
    }
});

$('#theme').onclick = () => {
    state.light = !state.light;
    applyTheme();
    saveData();
};

$('#views').onclick = (e) => {
    const v = e.target.closest('button')?.dataset.go;
    if (v) showView(v);
};

$('#hx').onchange = (e) => {
    state.hx = e.target.value;
    renderProgressView();
};

$('#tabs').onclick = (e) => {
    const k = e.target.dataset.day;
    if (k) {
        state.day = k;
        saveData();
        renderApp();
    }
};

$('#list').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
        $('#exs').open = false;
        state.pos[state.day] = +b.dataset.pos;
        saveData();
        renderApp();
    }
};

$('#info').onclick = (e) => {
    if (e.target.id != 'pr') return;
    const exercise = getCurrentExercise();
    recordForm.reset();
    $('#dt').textContent =
        buildExerciseConfig(getCurrentExerciseId()).name +
        (buildExerciseConfig(getCurrentExerciseId()).eq == 'Halteres'
            ? ' (kg por halter)'
            : ' (kg)');
    if (!exercise && getCurrentExerciseId() == 'si') {
        recordFields.prw.value = 40;
        recordFields.prr.value = 6;
    }
    if (exercise) {
        recordFields.prw.value = exercise.pr.w;
        recordFields.prr.value = exercise.pr.r;
        recordFields.hab.value = exercise.hab || '';
    }
    $('#dlg').showModal();
};

$('#cancel').onclick = () => $('#dlg').close();

recordForm.onsubmit = () => {
    const id = getCurrentExerciseId(),
        old = state.db[id],
        exercise = {
            hist: [],
            ...buildExerciseConfig(id),
            ...old,
            pr: {
                w: roundWeight(recordFields.prw.value),
                r: +recordFields.prr.value,
            },
            hab: +recordFields.hab.value,
        };
    if (
        !old ||
        old.pr.w != exercise.pr.w ||
        old.pr.r != exercise.pr.r ||
        (old.hab || 0) != exercise.hab
    ) {
        const max = estimateOneRepMax(exercise.pr.w, exercise.pr.r);
        /* habitual prevalece, limitado ao estimado para reps mínimas */
        exercise.w = floorToIncrement(
            exercise.hab
                ? Math.min(exercise.hab, max / (1 + exercise.lo / 30))
                : max / (1 + (exercise.lo + 2) / 30),
            exercise.inc,
        );
        exercise.tg = Array(exercise.n).fill(exercise.lo);
        exercise.why = 'Carga inicial estimada (Epley) com margem.';
        exercise.cur = createPendingSets(exercise);
        delete exercise.pend;
        (exercise.prs = exercise.prs || []).push({
            ...exercise.pr,
            date: Date.now(),
        });
    }
    saveBackupCopy();
    state.db[id] = exercise;
    saveData();
    renderApp();
};

/* cronômetro baseado em timestamp; bipe pré-agendado toca em segundo plano */

$('#go').onclick = () => {
    $('#time').dataset.over = '';
    $('#timer').classList.remove('done');
    if (state.end) {
        state.left = Math.max(1, Math.ceil((state.end - Date.now()) / 1000));
        state.end = 0;
        cancelAlarm();
        saveData();
        updateRestTimer();
    } else startRestTimer(state.left || getRestDuration());
};

$('#rst').onclick = () => {
    state.end = 0;
    state.left = 0;
    cancelAlarm();
    $('#time').dataset.over = '';
    $('#timer').classList.remove('done');
    document.title = 'Trainly: progressão de cargas';
    saveData();
    updateRestTimer();
};

$('#rest').value = state.rest;

$('#auto').checked = state.auto;

$('#rest').onchange = (e) => {
    state.rec = $('#rec').checked = false;
    state.rest = Math.min(900, Math.max(10, +e.target.value || 90));
    e.target.value = state.rest;
    state.left = 0;
    saveData();
    updateRestTimer();
};

$('#auto').onchange = (e) => {
    state.auto = e.target.checked;
    saveData();
};

document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.end) {
        keepScreenAwake();
        audioContext?.resume();
    }
    updateRestTimer();
});

document.addEventListener('pointerdown', () => {
    if (state.end && !audioContext) scheduleAlarm(Math.max(0, (state.end - Date.now()) / 1000));
});

$('#rec').checked = state.rec;

$('#rec').onchange = (e) => {
    state.rec = e.target.checked;
    state.left = 0;
    saveData();
    updateRestTimer();
};
/* excel */

$('#xls').onclick = () => exportToExcel(null, '#xmsg');

$('#xw').onclick = () => exportToExcel(getWorkoutExerciseIds(), '#wm');

$('#last').onclick = () => {
    let n = 0;
    for (const id of getWorkoutExerciseIds()) {
        const exercise = state.db[id],
            p = getWorkingSets(exercise?.hist.at(-1)?.sets || []);
        if (!p.length) continue;
        let k = 0,
            used = false;
        for (const c of exercise.cur) {
            if ((c.t || 'e') != 'e') continue;
            const q = p[k++] || p.at(-1);
            if (!c.done) {
                Object.assign(c, {
                    w: q.w,
                    r: q.r,
                    rir: q.rir,
                });
                used = true;
            }
        }
        if (used) n++;
    }
    saveData();
    renderApp();
    $('#wm').textContent = n
        ? `Cargas e reps do treino passado carregadas em ${n} exercício(s).`
        : `Nenhum treino passado de ${state.day} para importar.`;
};
/* demonstrações: ExerciseDB V1. Só vale nome EXATO; sem correspondência segura, sem GIF (ep, ab) */

document.addEventListener('click', async (e) => {
    const t = e.target,
        k = requestedGifKey;
    if (t.dataset?.try) {
        const i = t.dataset.try;
        await showGifById(
            k,
            i,
            `<button class="p" data-use="${i}">É este movimento: usar</button><button data-again>Voltar</button>`,
        );
    } else if (t.dataset?.use) {
        (state.gif = state.gif || {})[k] = t.dataset.use;
        saveData();
        renderExerciseGif(k);
    } else if (t.dataset && 'again' in t.dataset) renderExerciseGif(k);
});
/* biblioteca */

$('#q').oninput = renderExerciseLibrary;

renderExerciseLibrary();

document.addEventListener('click', (e) => {
    const id = e.target.closest?.('[data-how]')?.dataset.how,
        c = e.target.dataset?.close;
    if (c) $('#' + c).close();
    if (!id) return;
    const [g, d, sec, a, m, tip, err] = EXERCISE_GUIDE[id];
    $('#hb').innerHTML =
        `<h2 id="hn">${EXERCISES[id][0]}</h2><div id="gif" aria-live="polite"></div><p>${d}</p><p><b>Principal:</b> ${g}<br><b>Secundários:</b> ${sec}<br><b>Equipamento:</b> ${EXERCISES[id][2]}</p><ol><li><b>Posição inicial:</b> ${a}</li><li><b>Execução:</b> ${m}</li><li><b>Posição final:</b> retorne com controle à posição inicial.</li></ol><p><b>Dica:</b> ${tip}<br><b>Erro comum:</b> ${err}</p>`;
    $('#how').showModal();
    renderExerciseGif(id);
});
/* backup */

/* backup */
$('#xim').onclick = () => $('#xfile').click();

$('#xfile').onchange = async (e) => {
    const say = (t) => ($('#xmsg').textContent = t);
    try {
        const wb = XLSX.read(await e.target.files[0].arrayBuffer()),
            o = JSON.parse(
                XLSX.utils
                    .sheet_to_json(wb.Sheets.Dados, {
                        header: 1,
                    })
                    .map((r) => r[0])
                    .join(''),
            );
        if (!isValidData(o)) throw 0;
        requestDataReplace(o);
    } catch (exercise) {
        say('Arquivo inválido: use um Excel exportado pelo Trainly. Nada foi alterado.');
    }
    e.target.value = '';
};

$('#cfy').onclick = () => {
    saveBackupCopy();
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(pendingImport));
        location.reload();
    } catch (e) {
        showBackupMessage('Falha ao salvar.');
    }
};

$('#exp').onclick = async () => {
    const data = JSON.stringify(state),
        filename = `trainly-backup-${new Date().toISOString().slice(0, 10)}.json`;
    $('#raw').value = data;
    $('#raw').hidden = false;
    try {
        const d = window.claude?.use && (await claude.use('downloads'));
        if (d)
            await d.save({
                filename,
                data,
            });
        else {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(
                new Blob([data], {
                    type: 'application/json',
                }),
            );
            a.download = filename;
            a.click();
        }
        showBackupMessage('Backup gerado. Se o arquivo não aparecer, copie o texto acima.');
    } catch (e) {
        showBackupMessage('Download cancelado ou bloqueado: copie o texto acima.');
    }
};

$('#imp').onclick = () => $('#file').click();

$('#file').onchange = async (e) => {
    try {
        const o = JSON.parse(await e.target.files[0].text());
        if (!isValidData(o)) throw 0;
        requestDataReplace(o);
    } catch (exercise) {
        showBackupMessage('Arquivo inválido. Nada foi alterado.');
    }
    e.target.value = '';
};

$('#undo').onclick = () => {
    const o = readStoredData(BACKUP_KEY);
    if (o) requestDataReplace(o);
    else showBackupMessage('Sem cópia anterior.');
};

addEventListener('storage', (e) => {
    const o = e.key == STORAGE_KEY && readStoredData(STORAGE_KEY);
    if (o) {
        state = o;
        renderApp();
    }
});

setInterval(updateRestTimer, 250);

renderApp();

showView(activeView);

updateRestTimer();