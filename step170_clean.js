"    // --- SAJU & TAROT FUSION LOGIC ---
    const stemChars = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const stemHangul = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
    const branchChars = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    const branchHangul = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

    const stemElements = [
        'wood', 'wood', // 甲, 乙
        'fire', 'fire', // 丙, 丁
        'earth', 'earth', // 戊, 己
        'metal', 'metal', // 庚, 辛
        'water', 'water'  // 壬, 癸
    ];

    const branchElements = [
        'water', // 子 (0)
        'earth', // 丑 (1)
        'wood',  // 寅 (2)
        'wood',  // 卯 (3)
        'earth', // 辰 (4)
        'fire',  // 巳 (5)
        'fire',  // 午 (6)
        'earth', // 未 (7)
        'metal', // 申 (8)
        'metal', // 酉 (9)
        'earth', // 戌 (10)
        'water'  // 亥 (11)
    ];

    const fallbackCards = [
        {
            id: 'fallback-fool',
            number: '0',
            title: '광대 (The Fool)',
            type: 'Major Arcana',
            borderClass: 'border-minimal-celestial',
            themeClass: 'theme-cosmic-blue',
            illustSrc: 'assets/illustration_eye.png',
            meaningUpright: '모험, 자유, 새로운 시작, 순수',
            meaningReversed: '무모함, 무책임, 계획 없음, 불안정',
            description: '광대 카드는 미지의 세계를 향해 나아가는 순수한 여행자를 상징합니다. 두려움 없는 도전과 무한한 가능성을 가리킵니다.',
            isDefault: true
        },
        {
            id: 'fallback-magician',
            number: 'I',
            title: '마법사 (The Magician)',
            type: 'Major Arcana',
            borderClass: 'border-gold-filigree',
            themeClass: 'theme-midnight-viol
<truncated 21642 bytes>