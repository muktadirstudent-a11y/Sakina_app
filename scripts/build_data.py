"""Builds src/data/*.json from the downloaded source texts.

Quran and hadith text is copied from the sources, never typed by hand.
Only theme titles, intros, story titles and search words are written here.
Usage: python3 scripts/build_data.py <folder with the downloaded sources>
"""
import json, re, sys, os

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data')
os.makedirs(OUT, exist_ok=True)
load = lambda n: json.load(open(os.path.join(SRC, n), encoding='utf-8'))

ar = load('ara-quransimple.json')['quran']
en = load('eng-ummmuhammad.json')['quran']
info = load('qinfo.json')['chapters']
assert len(ar) == len(en) == 6236

BISM = ar[0]['text']
surahs = []
for c in info:
    n = c['chapter']
    a = [v['text'].strip() for v in ar if v['chapter'] == n]
    e = [v['text'].strip() for v in en if v['chapter'] == n]
    assert len(a) == len(e) == len(c['verses']), n
    # The source merges the Bismillah into verse 1 of each surah; the app shows it separately.
    if n not in (1, 9):
        assert a[0].startswith(BISM + ' '), n
        a[0] = a[0][len(BISM):].strip()
    surahs.append({'n': n, 'name': c['name'], 'en': c['englishname'],
                   'place': 'Makkah' if c['revelation'] == 'Mecca' else 'Madinah', 'ar': a, 'tr': e})
json.dump({'bismillah': BISM, 'surahs': surahs}, open(f'{OUT}/quran.json', 'w', encoding='utf-8'),
          ensure_ascii=False, separators=(',', ':'))

# ---------------------------------------------------------------- hadith
HAD = {
    'b1': ('bukhari', '1', 'Intentions'),
    'b39': ('bukhari', '39', 'Religion is easy'),
    'b1166': ('bukhari', '1166', 'The prayer for guidance (Istikhara)'),
    'b1303': ('bukhari', '1303', 'The Prophet weeps for his son'),
    'b1469': ('bukhari', '1469', 'No gift better than patience'),
    'b2363': ('bukhari', '2363', 'The man and the thirsty dog'),
    'b2448': ('bukhari', '2448', 'The prayer of the oppressed'),
    'b3470': ('bukhari', '3470', 'The man who walked towards repentance'),
    'b5017': ('bukhari', '5017', 'What the Prophet recited at night'),
    'b5642': ('bukhari', '5642', 'Not even the prick of a thorn'),
    'b5971': ('bukhari', '5971', 'Your mother, your mother, your mother'),
    'b5999': ('bukhari', '5999', 'More merciful than a mother'),
    'b6114': ('bukhari', '6114', 'Who is truly strong'),
    'b6116': ('bukhari', '6116', 'Do not become angry'),
    'b6321': ('bukhari', '6321', 'The last third of the night'),
    'b6340': ('bukhari', '6340', 'Do not rush your prayer'),
    'b6369': ('bukhari', '6369', 'A prayer against worry, grief and debt'),
    'b6416': ('bukhari', '6416', 'Like a traveller'),
    'b6465': ('bukhari', '6465', 'Small and constant'),
    'b6490': ('bukhari', '6490', 'When you compare yourself'),
    'b6507': ('bukhari', '6507', 'Meeting Allah'),
    'b7405': ('bukhari', '7405', 'I am with him if he remembers Me'),
    'm91': ('muslim', '91.01', 'What pride really is'),
    'm918': ('muslim', '918.02', 'Umm Salama and something better'),
    'm2564': ('muslim', '2564.03', 'What Allah looks at'),
    'm2588': ('muslim', '2588', 'Forgiving raises you'),
    'm2664': ('muslim', '2664', 'Do not lose heart'),
    'm2699': ('muslim', '2699.01', 'The path of knowledge'),
    'm2747': ('muslim', '2747.01', 'The lost camel'),
    'm2999': ('muslim', '2999', 'Good in every affair'),
    't1162': ('tirmidhi', '1162', 'The best of you'),
    't2344': ('tirmidhi', '2344', 'Provided for like the birds'),
    't2516': ('tirmidhi', '2516', 'Be mindful of Allah'),
}
NAMES = {'bukhari': 'Sahih al-Bukhari', 'muslim': 'Sahih Muslim', 'tirmidhi': "Jami' at-Tirmidhi"}
books = {b: load(f'eng-{b}.json')['hadiths'] for b in NAMES}
hadith = {}
for k, (b, num, title) in HAD.items():
    m = [h for h in books[b] if str(h.get('arabicnumber')) == num]
    assert len(m) == 1, (k, len(m))
    t = m[0]['text'].strip()
    t = re.sub(r'\s*\(See (Hadith No|Fath).*$', '', t)      # cut-off editor's cross references
    t = re.sub(r'^(.{0,160}?):(?=[A-Z"“])', r'\1: ', t)      # missing space after the narrator
    assert len(t) > 60, k
    grade = 'Sahih' if b != 'tirmidhi' else next(g['grade'] for g in m[0]['grades'] if g['name'] == 'Al-Albani') + ' (al-Albani)'
    hadith[k] = {'title': title, 'text': t, 'ref': f"{NAMES[b]} {num.split('.')[0]}", 'grade': grade}
json.dump(hadith, open(f'{OUT}/hadith.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- stories told by the Quran itself
ST = {
    'yusuf_well': ('Yusuf and the well', 'A boy betrayed by his own brothers, and not forgotten.', [(12, 4, 18)]),
    'yaqub': ("Yaqub's grief", 'A father who weeps for his son and still does not despair.', [(12, 83, 87)]),
    'yusuf_forgives': ('Yusuf forgives his brothers', 'Years later, the one who was wronged holds all the power.', [(12, 88, 93), (12, 99, 101)]),
    'yusuf_tempted': ('Yusuf behind closed doors', 'Holding on to what is right when no one would know.', [(12, 23, 34)]),
    'musa_sea': ('Musa at the sea', 'An army behind, the water ahead, and no way out.', [(26, 60, 68)]),
    'musa_madyan': ('Musa arrives in Madyan', 'A stranger with no home and no work asks for any good.', [(28, 21, 28)]),
    'musa_mother': ('The mother of Musa', 'She has to let go of her child to save him.', [(28, 7, 13)]),
    'musa_speech': ('Musa asks for help to speak', 'Facing the hardest task of his life, he asks for ease.', [(20, 24, 36)]),
    'yunus': ('Yunus in the darkness', 'A call from inside the whale is heard.', [(37, 139, 148), (21, 87, 88)]),
    'ayyub': ('Ayyub and his illness', 'A long hardship, a short prayer, and relief.', [(21, 83, 84), (38, 41, 44)]),
    'ibrahim_fire': ('Ibrahim and the fire', 'One young man stands alone against his whole people.', [(21, 57, 70)]),
    'ibrahim_family': ('Ibrahim leaves his family in the valley', 'A prayer over loved ones left far away.', [(14, 35, 41)]),
    'maryam': ('Maryam under the palm tree', 'Alone, in pain, and afraid of what people will say.', [(19, 16, 33)]),
    'zakariya': ("Zakariya's quiet prayer", 'He is old, and he has never stopped asking.', [(19, 2, 11)]),
    'sulayman': ('Sulayman and the ant', 'A king stops, smiles, and gives thanks.', [(27, 15, 19)]),
    'cave': ('The youths of the cave', 'Young people leave everything to keep their faith.', [(18, 9, 18)]),
    'adam': ("Adam's repentance", 'The first mistake, and the first way back.', [(7, 19, 23), (2, 37, 37)]),
    'luqman': ("Luqman's advice to his son", 'A father says what matters most.', [(31, 12, 19)]),
    'thawr': ('Two in the cave', 'The Prophet comforts his companion while they are hunted.', [(9, 40, 40)]),
}
stories = {k: {'title': t, 'about': a, 'ranges': [list(r) for r in rs]} for k, (t, a, rs) in ST.items()}

# ---------------------------------------------------------------- themes
# key: title, intro, passages, stories, hadith, search words ("a b" = phrase)
T = {
'anxiety': ('Anxious or worried', 'When your mind will not settle, these verses speak to the heart directly.',
  [(13, 28, 28), (94, 1, 8), (65, 2, 3), (2, 286, 286)], ['musa_sea', 'thawr'], ['b6369', 'b5642', 't2344'],
  'anxious,anxiety,worry,worried,worrying,nervous,panic,panicking,overthinking,overthink,stress,stressed,stressing,tense,uneasy,restless,overwhelm,overwhelmed,pressure,on edge,cant relax,mind racing,cant stop thinking,what if,freaking out,uncertain,uncertainty'),
'sadness': ('Sad or low', 'Sadness is not a failure of faith. Prophets felt it too.',
  [(93, 1, 11), (94, 1, 8), (12, 86, 86), (13, 28, 28)], ['yaqub', 'yunus'], ['b5642', 'm2999'],
  'sad,sadness,unhappy,not happy,down,low,cry,crying,cried,tears,miserable,upset,feeling down,feeling low,blue,gloomy,hurting,not okay,not ok,not good,heavy heart,bad day,emotional,not feeling good,not feeling great,feel bad,feel terrible,feel awful'),
'grief': ('Grieving someone', 'For the loss of someone you love. Take these slowly.',
  [(2, 155, 157), (89, 27, 30), (3, 185, 185), (93, 1, 5)], ['yaqub'], ['b1303', 'm918'],
  'grief,grieving,grieve,mourning,died,passed away,lost my father,lost my mother,lost my dad,lost my mum,lost my mom,lost my friend,lost my brother,lost my sister,lost my wife,lost my husband,lost my grandmother,lost my grandfather,lost my child,lost someone,funeral,janazah,miss him so much,miss her so much,bereaved,miscarriage,is dead,death of'),
'lonely': ('Lonely', 'You are nearer to being heard than it feels right now.',
  [(2, 186, 186), (50, 16, 16), (93, 1, 11), (20, 46, 46)], ['thawr', 'maryam', 'yunus'], ['b7405', 'b6321'],
  'lonely,alone,loneliness,isolated,no friends,no one,nobody,left out,ignored,abandoned,no one cares,nobody cares,no one understands,nobody understands,by myself,invisible,unwanted,unloved'),
'hopeless': ('Losing hope', 'These verses were sent to people who thought it was over.',
  [(39, 53, 53), (94, 1, 8), (93, 1, 11), (2, 186, 186)], ['yunus', 'musa_sea', 'ayyub'], ['b5999', 'm2999'],
  'hopeless,no hope,despair,despairing,give up,giving up,depressed,depression,pointless,whats the point,cant go on,cant do this anymore,empty,numb,broken,lost all hope,nothing works,stuck,dark place,falling apart,feel nothing,nothing matters,dont care anymore'),
'guilt': ('Guilty about something you did', 'The door back is open, and it is wider than the mistake.',
  [(39, 53, 54), (3, 135, 136), (4, 110, 110), (25, 70, 71)], ['adam', 'yunus'], ['b3470', 'm2747', 'b5999'],
  'guilt,guilty,sin,sins,sinned,sinning,repent,repentance,tawbah,tawba,forgive me,forgiveness from allah,regret,regretting,ashamed,shame,haram,did something wrong,did something bad,bad person,made a mistake,messed up,zina,lied,cheated,will allah forgive,hypocrite'),
'anger': ('Angry', 'Slow down for a minute and let these be recited to you.',
  [(3, 133, 134), (41, 34, 36), (42, 36, 37), (42, 43, 43)], ['yusuf_forgives'], ['b6114', 'b6116', 'm2588'],
  'angry,anger,furious,rage,mad at,so mad,irritated,annoyed,frustrated,frustration,temper,lost my temper,yelled,shouted,hate him,hate her,hate them,resent,revenge,pissed off'),
'hurt': ('Hurt or betrayed by someone', 'Being let down by people close to you is an old and well understood pain.',
  [(15, 97, 99), (12, 18, 18), (42, 39, 43), (41, 34, 36)], ['yusuf_well', 'yusuf_forgives'], ['b2448', 'm2588', 'b1469'],
  'betrayed,betrayal,hurt me,hurt by,lied to me,used me,backstabbed,stabbed me in the back,talked behind,gossip,rumours,rumors,insulted,disrespected,let me down,trusted,broke my trust,cheated on me,fake friends,bullied,bullying,mean to me,rude to me,mocked,laughed at'),
'forgiving': ('Struggling to forgive', 'Forgiving is hard. The Quran does not pretend otherwise, and it tells you what it earns.',
  [(24, 22, 22), (42, 40, 43), (3, 134, 134)], ['yusuf_forgives'], ['m2588', 'b6114'],
  'forgive,forgiving,cant forgive,hard to forgive,forgive him,forgive her,forgive them,forgive someone,grudge,let it go,let go of,move past,make peace,reconcile,apologise,apologize'),
'injustice': ('Treated unfairly', 'Nothing done to you has gone unseen.',
  [(14, 42, 42), (4, 148, 149), (28, 4, 6), (42, 39, 43)], ['musa_sea', 'yusuf_well'], ['b2448'],
  'unfair,injustice,oppressed,oppression,wronged,treated badly,mistreated,discriminated,discrimination,racism,racist,islamophobia,blamed for,falsely accused,accused,not fair,exploited,underpaid,cheated me,boss is,treated unfairly,palestine,gaza,war'),
'money': ('Worried about money', 'On provision, and where it comes from.',
  [(65, 2, 3), (11, 6, 6), (94, 1, 8), (2, 155, 157)], ['musa_madyan'], ['t2344', 'b6369', 'b1469'],
  'money,debt,debts,im broke,so broke,am broke,went broke,rent,bills,loan,poor,poverty,cant afford,afford,financial,finances,financially,expenses,rizq,provision,struggling to pay,savings,salary,income'),
'work': ('Looking for work, or turned down', 'Musa once sat in the shade in a strange town with nothing, and asked for any good at all.',
  [(28, 24, 24), (65, 2, 3), (2, 216, 216), (94, 1, 8)], ['musa_madyan'], ['m2664', 't2344', 'b6340'],
  'job,jobs,work,career,unemployed,interview,interviews,rejected,rejection,rejections,application,applications,applied,fired,laid off,redundant,resume,recruiter,visa sponsorship,no job,cant find a job,job hunting,lost my job,business,promotion,not hired,didnt get the job,didnt get a job,no callback'),
'study': ('Exams and studying', 'The prayer Musa made before his hardest conversation, and a prayer for knowledge.',
  [(20, 25, 28), (20, 114, 114), (94, 1, 8), (2, 286, 286)], ['musa_speech'], ['m2699', 'm2664', 'b6465'],
  'exam,exams,study,studying,studies,test tomorrow,assignment,assignments,university,uni,school,college,grades,marks,fail my,thesis,presentation,public speaking,speech,cant focus,focus,concentrate,concentration,procrastinating,procrastination,final exams,homework,degree'),
'decision': ('Facing a decision', 'For when you do not know which way is better for you.',
  [(2, 216, 216), (3, 159, 159), (65, 3, 3), (1, 1, 7)], ['musa_madyan', 'cave'], ['b1166', 't2516'],
  'decision,decide,deciding,choice,choose,choosing,confused,confusion,dont know what to do,not sure what to do,unsure,which way,should i,crossroads,guidance,istikhara,torn between,options,dilemma,clarity,direction'),
'illness': ('Ill or in pain', 'For you, or for someone you are caring for.',
  [(26, 78, 82), (21, 83, 84), (17, 82, 82), (2, 155, 157)], ['ayyub'], ['b5642', 'm2999'],
  'sick,ill,illness,disease,pain,hospital,surgery,operation,cancer,chronic,diagnosis,diagnosed,injury,injured,unwell,fever,health,mother is sick,father is sick,mum is sick,mom is sick,dad is sick,healing,shifa,cure,recover,recovery,infertility'),
'fear': ('Afraid', 'For fear of people, of what is coming, or of nothing you can name.',
  [(2, 255, 255), (9, 51, 51), (20, 46, 46), (3, 173, 174), (10, 62, 64)], ['thawr', 'musa_sea', 'ibrahim_fire'], ['t2516'],
  'afraid,fear,scared,frightened,terrified,fearful,danger,unsafe,threatened,what will happen,future scares,scary,worst case,jinn,nightmare,nightmares'),
'sleep': ("Can't sleep", 'Put the phone down after you press play. The sleep timer is in the player.',
  [(2, 255, 255), (2, 285, 286), (112, 1, 4), (113, 1, 5), (114, 1, 6)], ['cave'], ['b5017', 'b6321'],
  'sleep,insomnia,cant sleep,awake,3am,2am,4am,late at night,bedtime,before bed,going to bed,sleepless,tonight,night'),
'tired': ('Worn out', 'You are not asked to carry more than you can.',
  [(2, 286, 286), (94, 1, 8), (2, 153, 153), (3, 200, 200)], ['maryam', 'ayyub'], ['b39', 'b6465', 'b1469'],
  'tired,exhausted,exhaustion,burnt out,burnout,burned out,drained,fatigue,worn out,no energy,too much,cant cope,cant keep up,patience,patient,sabr,hard time,difficult time,difficult,hardship,struggling,struggle,going through a lot,tough'),
'gratitude': ('Grateful or happy', 'Good news deserves a moment too.',
  [(14, 7, 7), (55, 1, 13), (16, 18, 18), (93, 9, 11)], ['sulayman'], ['m2999'],
  'grateful,gratitude,thankful,happy,happiness,blessed,alhamdulillah,joy,joyful,good news,excited,got the job,passed my,celebrate,celebrating,content,amazing,great day,wonderful,proud of,engaged,new baby,relieved'),
'jealousy': ('Comparing yourself to others', 'For when everyone else seems further ahead.',
  [(4, 32, 32), (20, 131, 131), (57, 20, 21), (113, 1, 5)], [], ['b6490', 'm2564'],
  'jealous,jealousy,envy,envious,compare,comparing,comparison,everyone else,behind in life,falling behind,behind everyone,others have,friends are ahead,social media,instagram,better than me,more successful,why not me'),
'worth': ('Feeling not good enough', 'What you are worth was settled before anyone had an opinion of you.',
  [(95, 4, 4), (17, 70, 70), (49, 13, 13), (3, 139, 139)], ['maryam'], ['m2564', 'b2363', 'b7405'],
  'worthless,not good enough,not enough,ugly,insecure,insecurity,self esteem,confidence,no confidence,failure,im a failure,useless,hate myself,hate my body,hate how i look,the way i look,loser,inadequate,not worthy,disappointed in myself,disappointment,self doubt,imposter,stupid,embarrassed'),
'failure': ('After a setback', 'For the day after something did not work out.',
  [(3, 139, 140), (57, 22, 23), (2, 216, 216), (94, 1, 8)], ['yunus', 'musa_madyan'], ['m2664', 'm2999'],
  'failed,fail,failing,setback,didnt work out,didnt get,went wrong,lost everything,start again,starting over,disappointed,wasted,ruined,missed out,missed my chance'),
'parents': ('Parents and family', 'On the people who raised you, including when it is not simple.',
  [(17, 23, 25), (31, 14, 15), (46, 15, 15)], ['luqman', 'ibrahim_fire'], ['b5971'],
  'parents,mother,father,mum,mom,dad,ammu,abbu,family,argument with my,fight with my,fought with,fighting with my,family problems,my brother,my sister,siblings,in laws,relatives,parents dont'),
'marriage': ('Marriage and love', 'On finding a partner, and on being a good one.',
  [(30, 21, 21), (25, 74, 74), (28, 24, 24)], ['musa_madyan'], ['t1162', 'b6340'],
  'marriage,marry,married,wife,husband,spouse,wedding,nikah,love,in love,partner,relationship,soulmate,single,find someone,girlfriend,boyfriend,fiance,crush'),
'heartbreak': ('Heartbroken', 'For the end of something you hoped would last.',
  [(2, 216, 216), (93, 1, 11), (65, 2, 3), (94, 1, 8)], ['yaqub', 'yunus'], ['m918', 'm2999', 'b5642'],
  'heartbreak,heartbroken,breakup,broke up,break up,broken heart,divorce,divorced,divorcing,separated,separation,left me,ex,my ex,dumped,ghosted,still love,miss her,miss him,moving on,move on,get over'),
'distant': ('Far from Allah', 'Wanting to come back is already a step.',
  [(57, 16, 17), (2, 186, 186), (39, 53, 54), (2, 152, 152)], ['adam', 'cave'], ['b7405', 'b6465', 'b39'],
  'distant from allah,far from allah,weak iman,iman,imaan,faith,losing faith,lost faith,dont pray,stopped praying,not praying,missing prayers,missed prayer,salah,lazy to pray,disconnected,spiritually,doubt,doubts,doubting,come back to allah,closer to allah,closer to god,far from god,practicing,revert,convert'),
'purpose': ('Looking for meaning', 'On why any of this is here, you included.',
  [(51, 56, 58), (67, 1, 3), (3, 190, 191), (23, 115, 116)], ['cave', 'ibrahim_fire'], ['b1', 'b6416'],
  'purpose,meaning,meaning of life,why am i here,why do we exist,lost in life,feel lost,feeling lost,direction in life,what am i doing,what i am doing,what im doing,with my life,aimless,unmotivated,motivation,no motivation,bored,life feels'),
'death': ('Thinking about death', 'On what comes after, and who is waiting to meet you.',
  [(3, 185, 185), (89, 27, 30), (41, 30, 32), (67, 1, 2)], [], ['b6507', 'b6416'],
  'afraid of death,fear of death,scared of death,scared of dying,afraid of dying,mortality,afterlife,akhirah,grave,judgement day,judgment day,jannah,paradise,when i die,getting old'),
'habits': ('Fighting a habit or temptation', 'For the thing you keep going back to. Falling again does not close the door.',
  [(29, 45, 45), (79, 40, 41), (7, 200, 201), (39, 53, 53)], ['yusuf_tempted', 'adam'], ['m2747', 'b6465'],
  'addiction,addicted,habit,bad habit,temptation,tempted,desire,desires,lust,porn,smoking,smoke,vaping,drinking,alcohol,drugs,gambling,relapse,relapsed,self control,discipline,cant stop,keep going back,waswas,whispers,shaytan,keep doing'),
'waiting': ('Waiting for an answer to dua', 'For prayers you have made for a long time.',
  [(2, 186, 186), (40, 60, 60), (19, 2, 9), (93, 1, 5)], ['zakariya', 'yunus'], ['b6340', 'b6321', 't2516'],
  'dua,duas,prayer not answered,prayers not answered,unanswered,not answering,not listening,waiting,been waiting,still waiting,why isnt allah,keep praying,praying for so long,when will,delay,delayed,miracle'),
'homesick': ('Homesick or somewhere new', 'For being far from the people and the places that know you.',
  [(93, 1, 11), (28, 22, 24), (14, 37, 38), (29, 56, 60)], ['musa_madyan', 'ibrahim_family', 'cave'], ['b6416', 'b7405'],
  'homesick,far from home,miss home,miss my family,miss my parents,miss my mum,miss my mother,abroad,new country,new city,moved to,moving to,moving away,immigrant,international student,away from family,stranger,back home,dont belong,belong'),
'parenting': ('Children and pregnancy', 'For parents, and for those hoping to be.',
  [(25, 74, 74), (28, 7, 13), (14, 40, 41), (46, 15, 15)], ['musa_mother', 'maryam', 'luqman', 'zakariya'], ['b5999'],
  'child,children,kids,my son,my daughter,baby,pregnant,pregnancy,expecting,parenting,raising,trying to conceive,having a baby,motherhood,fatherhood,newborn,labour'),
'pride': ('Keeping the ego in check', 'A gentle reminder about standing on the earth, not above it.',
  [(31, 18, 19), (17, 37, 38), (25, 63, 65)], ['luqman', 'sulayman'], ['m91', 'm2588', 'b1'],
  'pride,arrogant,arrogance,ego,show off,showing off,boasting,humble,humility,riya,better than others,looking down on'),
'protection': ('Asking for protection', 'The verses many people recite for safety, morning and night.',
  [(2, 255, 255), (113, 1, 5), (114, 1, 6), (9, 51, 51)], ['ibrahim_fire', 'thawr'], ['b5017', 't2516'],
  'protection,protect,protect me,evil eye,nazar,black magic,sihr,travel,travelling,traveling,flight,journey,safe,safety,harm,ruqyah'),
'peace': ('Just want some peace', 'No reason needed. Sit with these for a while.',
  [(13, 28, 28), (48, 4, 4), (89, 27, 30), (1, 1, 7), (55, 1, 13)], ['cave', 'sulayman'], ['b7405', 'b6321'],
  'peace,calm,peaceful,quiet,relax,rest,comfort,something soothing,soothe,sakina,just listening,anything,something beautiful,reflect,remind me,reminder,i dont know how i feel,meh,okay,fine'),
}
CRISIS = {'title': 'You matter, and you are not alone', 'intro': 'Please reach out to a person first, using the numbers above. These verses can keep you company while you do.',
          'passages': [[93, 1, 11], [94, 1, 8], [2, 186, 186], [39, 53, 53]]}

NOTES = {
    '65:2': 'This verse begins with guidance about divorce. The line many people hold on to is at its end, and it continues into verse 3.',
    '2:216': 'This verse was revealed about fighting. Many people return to its second half, about what we love and what we hate.',
    '38:44': 'Commentators link this to an oath Ayyub had made while he was ill.',
}
nv = {s['n']: len(s['ar']) for s in surahs}
def ok(r): assert 1 <= r[1] <= r[2] <= nv[r[0]], r
themes, used_h, used_s = [], set(), set()
for k, (t, i, p, s, h, w) in T.items():
    for r in p: ok(r)
    assert all(x in stories for x in s) and all(x in hadith for x in h), k
    used_h |= set(h); used_s |= set(s)
    words = [x.strip() for x in w.split(',')]
    assert len(words) == len(set(words)), (k, [x for x in words if words.count(x) > 1])
    themes.append({'key': k, 'title': t, 'intro': i, 'passages': [list(r) for r in p], 'stories': s, 'hadith': h, 'words': words})
for s in stories.values():
    for r in s['ranges']: ok(r)
for r in CRISIS['passages']: ok(r)
print('themes', len(themes), 'stories', len(stories), 'hadith', len(hadith), 'unused:', set(hadith) - used_h, set(stories) - used_s)
json.dump({'themes': themes, 'stories': stories, 'crisis': CRISIS, 'notes': NOTES}, open(f'{OUT}/guide.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
