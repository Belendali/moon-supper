// Each preset, offering and reply has the same position in both languages.
// Keep the selection by index, so a language change never draws a new reply.
const zh={
wishes:[
 ['愿付出有回报','愿交完房租，还有余钱买束花','愿心里的小店，迎来第一位客人'],
 ['愿两心相悦','愿我喜欢的人，也正好喜欢我','愿我们都敢说真话，也愿意听完'],
 ['愿家人平安','愿今晚一觉睡到自然醒','愿爸妈安康，我也常回家吃饭'],
 ['愿所学有成','愿考到昨晚刚弄懂的那道题','愿明天答辩时，能把喜欢的事讲清楚']
],
diet:[
['元宝蛋饺','招财进宝'],['福橘','大吉大利'],['翡翠白菜','聚百财'],['锦鲤年糕','年年有余'],['牡丹','花开富贵'],['白米饭','衣食无忧'],
['桃花','遇见良缘'],['并蒂莲','情投意合'],['百合','百年好合'],['红豆酥','遥寄相思'],['双喜糖','分享喜悦'],['双色汤圆','相聚团圆'],
['寿桃','福寿绵长'],['长寿面','长长久久'],['佛手柑','福气常在'],['苹果','出入平安'],['柿子','事事顺心'],['小米粥','好好吃饭'],
['桂花糕','金榜折桂'],['青葱','聪慧明朗'],['红枣','早日高中'],['荔枝','临场顺利'],['核桃','解开难题'],['桂圆','圆满收笔']],
captions:[
 '年夜饭上的蛋饺，鼓鼓的像一枚金元宝。','年节吃福橘，取一个吉利。','白菜借「百财」的谐音，祝财源广进。','吉祥纹样里的鱼，借「余」字祝人富足。','牡丹入画，常寄托富贵之愿。','愿你一天忙完，回家还有一碗热饭。',
 '《诗经·桃夭》以桃花贺新婚。','并蒂莲，一茎开两朵，祝两人同心。','借百合的花名，祝人百年好合。','借王维诗里的红豆寄相思，酥馅用食用赤豆。','喜糖分作两颗，一颗给你，一颗给惦记的人。','圆圆的汤圆，寄托团聚的愿望。',
 '吉祥纹样里的桃，常用来为人祝寿。','福州人用细长的线面，寄托长寿的愿望。','传统三多纹里，佛手寓多福。','「苹」与「平」同音，愿你出入平安。','「柿」和「事」同音，愿你遇到的事都顺心。','愿再忙的时候，你也有空给自己煮碗粥。',
 '「折桂」曾指科举及第。今天，把桂花撒上糕。','借「葱」和「聪」的谐音，祝头脑清明。','「枣」与「早」同音，愿好消息早一点来。','愿你进了考场，也像平常一样从容。','再难的题，也能找到下手的地方。','像桂圆一样，给今天画上一个圆满的句号。'],


presetNotes:[
 ['愿你的辛苦，换来宽裕的日子。','愿你交完房租，还有一窗花香。','愿第一位客人，笑着推门而来。'],
 ['愿你望向的人，也正望着你。','愿你听见那句「我也喜欢你」。','愿每句真心话，都有人听完。'],
 ['愿你和家人，岁岁平安。','今夜我替你守窗，安心睡吧。','愿爸妈安康，你们常围一桌。'],
 ['愿你读过的书，都化作底气。','愿你一翻开试卷，就认出那道题。','愿明天答辩，你讲得从容又尽兴。']
],
openNotes:[
 '你许的愿，我轻轻收好了。',
 '今夜，分你一捧月光。',
 '愿你所盼，慢慢开花。',
 '慢慢来，我陪你走一段。',
 '愿往后的日子，常有小欢喜。',
 '谢谢你把心愿说给我听。'
],
pairs:[
 {title:'事事平安',line:'苹果和柿子相伴，借谐音祝人事事平安。'},
 {title:'福寿双全',line:'佛手寓福，桃寓寿。两样放一起，正是福寿双全。'},
 {title:'花开有喜',line:'喜糖放在桃花旁，连晚风都甜了。'},
 {title:'聪慧折桂',line:'青葱借「聪」音，桂花糕寄一份折桂的祝愿。'}
]
};
const en={
wishes:[
 ['May my work pay off.', 'May I have enough for flowers after rent.', 'May my little shop welcome its first customer.'],
 ['May we feel the same.', 'May the one I like feel the same way.', 'May we speak honestly and listen fully.'],
 ['Keep my family safe.', 'Let me sleep until I wake on my own.', 'May my parents stay well and I visit often.'],
 ['May I do well in school.', 'Let the test ask what I learned last night.', 'May I speak with joy at my thesis defense.']
],
diet:[
 ['Egg dumpling','Wealth'],['Mandarin','Good luck'],['Jade cabbage','Abundance'],['Koi rice cake','Plenty'],['Peony','Prosperity'],['Rice','Enough to eat'],
 ['Peach blossom','New love'],['Twin lotus','Harmony'],['Lily','Lasting love'],['Red bean puff','Longing'],['Wedding candy','Shared joy'],['Tangyuan','Reunion'],
 ['Peach bun','Long life'],['Long noodles','Many years'],['Buddha’s hand','Blessings'],['Apple','Safety'],['Persimmon','Ease'],['Millet porridge','Self-care'],
 ['Osmanthus cake','Success'],['Scallion','Clarity'],['Red dates','Good news'],['Lychee','Composure'],['Walnut','Insight'],['Longan','Fulfillment']
],
captions:[
 'New Year dumplings shaped like gold ingots.',
 'A lucky fruit for the Lunar New Year.',
 'In Chinese, cabbage echoes “a hundred riches.”',
 'Fish and surplus sound alike in Chinese.',
 'A peony in bloom is a wish for wealth.',
 'May a warm bowl of rice await you at home.',
 'An ancient ode greets a bride with peach blossom.',
 'Two flowers, one stem. Two hearts in tune.',
 'The lily’s name evokes a century of harmony.',
 'A nod to the red beans in Wang Wei’s poem.',
 'One sweet for you, one for someone dear.',
 'Round rice balls bring a family together.',
 'A peach is a birthday wish for a long life.',
 'In Fuzhou, long noodles wish you a long life.',
 'This fragrant citron stands for many blessings.',
 'In Chinese, apple echoes the word for peace.',
 'A Chinese pun wishes you ease in all you do.',
 'Even on busy days, take time for a warm meal.',
 'Osmanthus once marked success in the exams.',
 'In Chinese, scallion sounds like “clever.”',
 'Dates sound like “early” in Chinese. Good news soon!',
 'May the exam feel like an ordinary day.',
 'Even the hardest problem has a way in.',
 'A round fruit for a satisfying finish.'
],
presetNotes:[
 ['May your work bring you a little ease.', 'May your window be full of flowers.', 'May your first customer come in smiling.'],
 ['May they look your way, too.', 'May you hear “I like you too.”', 'May every honest word be heard.'],
 ['May your family be safe, year after year.', 'I’ll watch the window. Sleep well.', 'May you share many more meals at home.'],
 ['May each page give you courage.', 'May you recognize that question at once.', 'May your words come easily tomorrow.']
],
openNotes:[
 'I’ll keep your wish safe.',
 'Here’s a little moonlight for tonight.',
 'May your wish bloom in its own time.',
 'Take your time. I’ll walk with you.',
 'May small joys find you often.',
 'Thank you for telling me your wish.'
],
pairs:[
 {title:'Peace',line:'Apple and persimmon wish you peace in all things.'},
 {title:'A full life',line:'Citron for blessings, peach for long life.'},
 {title:'Sweet love',line:'Peach blossoms and candy sweeten the breeze.'},
 {title:'Bright minds',line:'A clear mind and a wish for exam success.'}
]
};
let lang=zh;
const tr=(chinese,english)=>lang===en?english:chinese;
let nextNote=Math.floor(Math.random()*zh.openNotes.length);
function chooseReply(text,kind){
 const index=kind>=0?lang.wishes[kind].indexOf(text):-1;
 return index>=0?{kind,index}:{kind:-1,index:nextNote++%zh.openNotes.length};
}
function replyFor({kind,index}){
 return kind<0?lang.openNotes[index]:lang.presetNotes[kind][index];
}
// These pairs are small discoveries on the table.
const matches=[[15,16],[12,14],[6,10],[19,18]];
function pairing(id,items){
 const p=items.get(id);
 if(!p)return null;
 for(let i=0;i<matches.length;i++){
  const [a,b]=matches[i];
  if(a!==id&&b!==id)continue;
  const q=items.get(a===id?b:a);
  if(q&&Math.hypot(p.x-q.x,p.z-q.z)<1.22*(p.size+q.size))return lang.pairs[i];
 }
 return null;
}
