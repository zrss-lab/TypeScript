console.log("hello,typescripe\n");
//1.基础类型-给变量标注类型
const username: string="Alice";
const age: number=25;
const isStudent: boolean=true;

console.log("【1.基础类型】");
console.log(`姓名：${username},年龄：${age},学生：${isStudent}\n`);

//2.数组与元组
const scores:number[]=[90,85,78];//数组
const coordinate:[number,number]=[10,20];//元组：固定长度和类型

console.log("【2.数组与元组】");
console.log(`分数：${scores.join(",")}，平均：${scores.reduce((a,b)=>a+b,0)/scores.length}`);
console.log(`坐标:(${coordinate[0]},${coordinate[1]})\n`);

//3.接口 - 描述对象的形状

interface Person{
    name:string;
    age:number;
    hobby?:string;//可选属性
}

function introduce(person:Person):string{const hobbypart=person.hobby ?`,爱好是${person.hobby}`:"";
return `我是${person.name},今年${person.age}岁${hobbypart}。`;

}

console.log("【3.接口】");
console.log(" "+ introduce({name:"Bob",age:30,hobby:"摄影"}));
console.log(" "+introduce({name:"Carol",age:28})+"\n"  );

// 4.函数-类型标注、默认参数、箭头函数
//普通函数：标注参数和返回值
function add(a:number,b:number):number{
    return a+b;
}
//默认参数
function greet (name:string,greeting:string="你好"):string{
    return `${greeting}，${name}！`;
}

// 箭头函数 
const multiply=(a:number,b:number): number=>a*b;

console.log("【4.函数】");
console.log(` add(3,5)=${add(3,5)}`);
console.log(`greet("小明","嗨")=${greet ("小明","嗨")}`);
console.log(` multiply(4,6)=${multiply(4,6)}\n`);

//5.类 - 面向对象 

class Animal {
// 参数属性：构造函数参数加修饰符,自动创建字段
constructor(public name:string){}
speak():string{
    return `${this.name}发出了声音。`;
}

}
class cat extends Animal{
    speak():string{
        return`${this.name}说:喵~`;
    }
}
console.log("【5.类】");
const mycat=new cat("小橘");
console.log(" "+mycat.speak()+"\n");

//6.泛型——写一次，适用多种类型
function first<T>(arr:T[]): T{
    return arr[0];
}
console.log("【6.泛型】");
console.log(`第一个数字：${first<number>([10,20,30])}`);
console.log(`第一个字符串:${first<string>(["苹果","香蕉","橙子"])}\n`);

//7. 联合类型—— 一个值可以是多种类型
type ID =number|string;
function showID(id:ID):string{
    return `ID是:${id}`;
}

console.log("【7.联合类型】");
console.log(" " +showID(1001));
console.log(" "+showID("A-2026")+"\n");

//8.实战小练习——简单的待办事项管理 
interface Todo{
    id:number;
    text:string;
    done:boolean;
}
class TodoList{
private todos:Todo[]=[];

add (text:string):void{
    this.todos.push({id:this.todos.length+1,text,done:false});
}
// 这里定义complete方法
complete(id:number): void{
const todo = this.todos.find(t =>t.id === id);
if (todo){
    todo.done = true ;
}
else {
    console.log(`未找到ID为${id}的待办事项`);
}

}


show():void{
    console.log("当前待办：");
    if(this.todos.length===0){
console.log(" (空列表)");
}
this.todos.forEach((t)=> {
    const status = t.done?"[√]":"[]";
    //修正了原代码中的字符串拼接空格问题
    console.log(`${status}＃${t.id} ${t.text}`);
} );
}
}


console.log("【8.实战：待办事项管理】");
const list=new TodoList();
list.add("学习 TypeScript 基础类型");
list.add("学习 TypeScript 基础类型");
list.add("写一个入门脚本");
list.add("运行并观察输出");
list.complete(1);
list.show();//完成第一项

console.log("\n 脚本运行完毕！试着修改上面的代码,重新运行看看效果.");








