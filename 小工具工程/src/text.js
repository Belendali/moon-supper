const diet=[
['元宝蛋饺','招财进宝'],['福橘','大吉大利'],['翡翠白菜','聚百财'],['锦鲤年糕','年年有余'],['牡丹','花开富贵'],['白米饭','衣食无忧'],
['桃花','遇见良缘'],['并蒂莲','情投意合'],['百合','百年好合'],['红豆酥','遥寄相思'],['双喜糖','分享喜悦'],['双色汤圆','相聚团圆'],
['寿桃','福寿绵长'],['长寿面','长长久久'],['佛手柑','福气常在'],['苹果','出入平安'],['柿子','事事顺心'],['小米粥','好好吃饭'],
['桂花糕','金榜折桂'],['青葱','聪慧明朗'],['红枣','早日高中'],['荔枝','临场顺利'],['核桃','解开难题'],['桂圆','圆满收笔']];
const captions=[
 '年夜饭上的蛋饺，鼓鼓的像一枚金元宝。','年节吃福橘，取一个吉利。','白菜借「百财」的谐音，祝财源广进。','吉祥纹样里的鱼，借「余」字祝人富足。','牡丹入画，常寄托富贵之愿。','愿你一天忙完，回家还有一碗热饭。',
 '《诗经·桃夭》以桃花贺新婚。','并蒂莲，一茎开两朵，祝两人同心。','借百合的花名，祝人百年好合。','借王维诗里的红豆寄相思，酥馅用食用赤豆。','喜糖分作两颗，一颗给你，一颗给惦记的人。','圆圆的汤圆，寄托团聚的愿望。',
 '吉祥纹样里的桃，常用来为人祝寿。','福州人用细长的线面，寄托长寿的愿望。','传统三多纹里，佛手寓多福。','「苹」与「平」同音，愿你出入平安。','「柿」和「事」同音，愿你遇到的事都顺心。','愿再忙的时候，你也有空给自己煮碗粥。',
 '「折桂」曾指科举及第。今天，把桂花撒上糕。','借「葱」和「聪」的谐音，祝头脑清明。','「枣」与「早」同音，愿好消息早一点来。','愿你进了考场，也像平常一样从容。','再难的题，也能找到下手的地方。','像桂圆一样，给今天画上一个圆满的句号。'];

// Each line answers the corresponding preset in wishes, regardless of the dishes.
const presetNotes=[
 ['愿你的辛苦，换来宽裕的日子。','愿你交完房租，还有一窗花香。','愿第一位客人，笑着推门而来。'],
 ['愿你望向的人，也正望着你。','愿你听见那句「我也喜欢你」。','愿每句真心话，都有人听完。'],
 ['愿你和家人，岁岁平安。','今夜我替你守窗，安心睡吧。','愿爸妈安康，你们常围一桌。'],
 ['愿你读过的书，都化作底气。','愿你一翻开试卷，就认出那道题。','愿明天答辩，你讲得从容又尽兴。']
];
const openNotes=[
 '你许的愿，我轻轻收好了。',
 '今夜，分你一捧月光。',
 '愿你所盼，慢慢开花。',
 '慢慢来，我陪你走一段。',
 '愿往后的日子，常有小欢喜。',
 '谢谢你把心愿说给我听。'
];
// Use a different starting point each visit and finish the set before repeating.
let nextNote=Math.floor(Math.random()*openNotes.length);
function replyFor(text,kind){
 const index=kind>=0?wishes[kind].indexOf(text):-1;
 if(index>=0)return presetNotes[kind][index];
 return openNotes[nextNote++%openNotes.length];
}
// These pairs are small discoveries on the table, not conditions for a wish.
const matches=[
 {a:15,b:16,title:'事事平安',line:'苹果和柿子相伴，借谐音祝人事事平安。'},
 {a:12,b:14,title:'福寿双全',line:'佛手寓福，桃寓寿。两样放一起，正是福寿双全。'},
 {a:6,b:10,title:'花开有喜',line:'喜糖放在桃花旁，连晚风都甜了。'},
 {a:19,b:18,title:'聪慧折桂',line:'青葱借「聪」音，桂花糕寄一份折桂的祝愿。'}
];
function pairing(id,items){
 const p=items.get(id);
 if(!p)return null;
 for(const pair of matches){
  if(pair.a!==id&&pair.b!==id)continue;
  const q=items.get(pair.a===id?pair.b:pair.a);
  if(q&&Math.hypot(p.x-q.x,p.z-q.z)<1.22*(p.size+q.size))return pair;
 }
 return null;
}
