<template>
  <div >
    <textarea ref="sqlCodeArea">{{value}}</textarea>
  </div>
</template>

<script>
import CodeMirror from 'codemirror'
import 'codemirror/addon/display/autorefresh'
import 'codemirror/lib/codemirror.css'
import 'codemirror/mode/sql/sql'
import 'codemirror/addon/hint/show-hint.css'
import 'codemirror/addon/hint/show-hint'
import 'codemirror/addon/hint/sql-hint'
import 'codemirror/addon/comment/comment'
import 'codemirror/keymap/sublime'
import 'codemirror/mode/sql/sql.js'  // 高亮
import 'codemirror/addon/edit/matchbrackets.js'  // 括号匹配
import "codemirror/addon/selection/active-line.js"  //光标行加深
import sqlFormatter from "sql-formatter";  //sql格式化
import 'codemirror/mode/javascript/javascript';
import 'codemirror/addon/hint/javascript-hint'
import 'codemirror/addon/display/placeholder'


export default {
  name: 'SQLEditor',
  props:['value',"disabled","placeholder","type"],
  data() {
    return {
      editor:null,
      hintType: '',
      hintStr:'',
    }
  },
  mounted() {
    document.addEventListener('paste', function(event) {
      var clipboardData = event.clipboardData;
      var pastedText = clipboardData.getData('text/plain');

      // 在此处对获取到的文本进行处理
      console.log('复制的文本：', pastedText);
    });
    if(this.$refs.sqlCodeArea){
      this.initEditor();
      if(!!this.value ){
        this.formatSql()
      }
      if(this.line>=0){
        this.setlineReadOnly();
      }
    }
  },
  computed:{
    tables(){
      return this.$store.state.rule.tableMap;
    },
  },
  watch:{
    // line(newVal,oldVal){
    //   if(newVal){
    //     this.setlineReadOnly();
    //   }
    // },
    value(newVal,oldVal){
      if(newVal !=''){
        // this.setEditorValue(newVal);
        if(this.type == 'customTemplateSQL'){
          this.setMarkTextEditorValue(newVal)
        }else{
          this.setEditorValue(newVal);
          this.formatSql();
          if(this.line>=0){
            this.setlineReadOnly();
          }
        }
      }
    }
  },
  methods: {
    initEditor(){
      this.editor = CodeMirror.fromTextArea(this.$refs.sqlCodeArea, {
        lineNumbers: this.disabled?false:true,
        mode: 'text/x-sparksql',
        showCursorWhenSelecting: true,
        // resetSelectionOnContextMenu:false,
        smartIndent:true,   // 自动缩进
        lineWrapping:true, // 代码折叠
        matchBrackets:true, // 括号匹配
        styleActiveLine:true, //光标行加深
        autofocus:false,
        autoRefresh:true,
        readOnly:this.disabled?'nocursor':false,
        firstLineNumber:1,
        // cursorBlinkRate:0,
        dragDrop:false,
        fontFamily: "SimSun",
        placeholder:this.placeholder,
        hintOptions: {
          completeSingle:false
        },
      });

      //注册自动补全事件
      if (!this.disabled) {
        let _this = this
        this.editor.on('keyup',(cm,event) => {
          if (event.key == '.') {// 点击点的时候提示表

            let map = {};
            for (let key in this.tables) {
              let newKey = key.split(".")[1];
              map[newKey] = this.tables[key];
            }
            let hintOptions = {completeSingle:false,tables:map};
            this.editor.setOption("hintOptions",hintOptions);
            this.editor.showHint();
          }else if((event.keyCode>=65&&event.keyCode<=90)){ //按键a-z的提示
            this.hintType = '2';
            let hintOptions = {completeSingle:false,hint:this.handleShowHint};
            this.editor.setOption("hintOptions",hintOptions);
            this.editor.showHint();
          }
        });

        this.editor.on('beforeChange', function (cm, change) {
          if (/^[\u4e00-\u9fa5]+$/.test(change.text[0])) {
            console.log(change.text)
            _this.hintType = '3';
            _this.hintStr = change.text[0];
            let hintOptions = {completeSingle:false,hint:_this.handleShowHint};
            _this.editor.setOption("hintOptions",hintOptions);
            _this.editor.showHint();
          }
        });
        this.editor.on('focus', function (cm, change) {
          _this.$emit("focus")
        });
      }
      this.editor.refresh();
    },
    // 展示
    handleShowHint(){
      const cur = this.editor.getCursor();	// 获取当前最新输入
      const token = this.editor.getTokenAt( cur);
      const word = token.string;
      let tipList = []
      // 默认提示列表
      let wordMap = CodeMirror.resolveMode("text/x-sparksql").keywords;
      for(const key in wordMap) {
        tipList.push({text:key.toUpperCase(),displayText:key.toUpperCase()})
      }

      // 参数
      let paramsData = this.$store.state.rule.paramList;
      paramsData.map(item => {
        if (item.dataType == 'date' || item.dataType == 'str') {
          tipList.push({ text: "'${" + item.paramNameEn + "}'", displayText: "${" + item.paramNameEn + "}" })
          tipList.push({ text: "'${" + item.paramNameEn + "}'", displayText: item.paramNameZh })
        } else {
          tipList.push({ text: "${" + item.paramNameEn + "}", displayText: "${" + item.paramNameEn + "}" })
          tipList.push({ text: "${" + item.paramNameEn + "}", displayText: item.paramNameZh })
        }

      });
      // 函数
      let funData = this.$store.state.rule.funList;
      funData.map(item=>{tipList.push({text:item.code+"()",displayText:item.code+"()"})});
      // 表
      for (let key in this.tables) {
        let arr = key.split(".");
        tipList.push({ text: key, displayText: key })
        tipList.push({text:arr[1],displayText:arr[1]})
      }

      let list =[];
      console.log("输入:"+word) ;
      tipList.map(param => {
        if(this.hintType == '2'){
          if(param.displayText.toUpperCase().indexOf(word.toUpperCase())>-1){
            list.push(param)
          }
        }else{
          if(param.displayText.indexOf(this.hintStr)>-1){
            list.push(param)
          }
        }
      });

      return {
        from: CodeMirror.Pos(cur.line, this.hintType == '2' ? token.start : token.start + 1 - this.hintStr.length ),	// 需要自动替换的起始位置（本案例中为最新输入的一个字符的位置）
        to: CodeMirror.Pos(cur.line, cur.ch),	// 需要自动替换的终止位置（本案例中为当前输入最末端）
        list,	// 由自动提示项组成的数组
      }
    },
    /**
     * 格式化SQL
     */
    formatSql(sql){
      if(sql==undefined){
        sql = this.editor.getValue();
      }
      sql= sql.replaceAll("${","leftplaceholder").replaceAll("}","rightplaceholder");
      let formaterSql = sqlFormatter.format(sql);
      let finalSql = formaterSql.replaceAll("leftplaceholder","${").replaceAll("rightplaceholder","}");
      this.editor.setValue(finalSql);
    },
    /**
     * 改变大小写
     * @param type
     */
    changeWordCase(type){
      let selection = this.refs.sqlCodeArea;
      selection = type=="upper" ? selection.toUpperCase():selection.toLowerCase();
      this.editor.replaceSelection(selection);
    },
    /**
     * 获取SQL代码
     * @returns
     */
    getEditorValue(){
      return this.editor.getValue();
    },
    // 获取n行以后得内容
    getAfterLineContent(line){
      if(line == 1){
        return this.editor.getValue();
      }
      var endLine = this.editor.lineCount() - 1; // 最后一行的行号
      var endCh = this.editor.getLine(endLine).length;
      return this.editor.getRange({ line: line, ch: 0 }, { line: endLine, ch: endCh });
    },
    /**
     * 清空SQL
     */
    clearSql(){
      this.editor.setValue("");
    },
    /**
     * 在光标位置插入内容
     */
    setContentToSQL(content){
      let post1=this.editor.getCursor();
      console.log('post1',post1);
      let pos2={
        line:post1.line,  //行号
        ch:post1.ch //光标位置
      }
      this.editor.replaceRange(content,pos2);
      this.editor.focus();
    },
    markText(name,showText,className){
      const pos1 = this.editor.getCursor();
      const pos2 = {};
      pos2.line = pos1.line;
      pos2.ch = pos1.ch;
      var dom = document.createElement("span");
      dom.className = className;
      dom.innerHTML = showText ;
      dom.data={};
      dom.data.id = name
      const bookMark = name ;
      const endPos = {line: pos2.line, ch: pos2.ch + bookMark.length};
      this.editor.replaceRange(bookMark, pos2);//先插入字符串
      //再对插入字符串进行标签制定（其实就是在codemirror中动态添加标签）
      this.editor.markText(pos2, endPos, {
        replacedWith: dom,
      });
      console.log("SQL内容",this.editor.getValue())
    },
    // 增加注释
    setReadOnlyText(type,text){
      // from
      let content = eval("/"+type+"/gi");
      let cursor = this.editor.getSearchCursor(content);
      var pos;let lineContent;
      while (cursor.findNext()) {
        let line = cursor.from().line;
        lineContent= this.editor.getLine(line)
        let ch = lineContent.length;
        pos = this.editor.posFromIndex(this.editor.indexFromPos({line: line, ch:ch}));

      }
      if(pos==undefined){return};
      //  1.先只读select from where 关键字
      let index = lineContent.toLowerCase().indexOf(type);
      this.editor.markText({line: pos.line, ch: index}, {line: pos.line, ch: index +type.length}, {readOnly: true});
      // 2.插入注释文本
      this.editor.replaceRange('\n'+" "+'\n',pos);
      // 设置为只读
      var dom =  document.createElement("span");
      dom.className = "example-tip";
      dom.innerHTML = "\n-- "+text+" ------------------------------------------------------------------------------------\n";
      this.editor.markText({line:pos.line+1,ch:0}, {line: pos.line+1, ch: this.editor.getLine(pos.line+1).length}, {replacedWith: dom,readOnly: true});
      this.editor.refresh();
    },
    // 增加注释
    setZhuShiToLine(){
      let keywords = {where:"过滤条件",from:"检核表",select:"表达式"};
      for(let key in keywords){
        let item = keywords[key];
        this.setReadOnlyText(key,item)
      }
    },
    onFocus(){
      this.editor.focus();
    },
    setMarkTextEditorValue(content,type){
      if(!content ){
        content = this.editor.getValue();
      }
      this.formatSql(content);
      // this.setZhuShiToLine();
      // 替换示例字段，示例变量
      let nameZh = "exampleColumn";
      for(let index=1;index<=20;index++){
        let name;
        let exampleField=nameZh+index;
        var cursor = this.editor.getSearchCursor(exampleField);
        if(index/5>1){
          let num;
          if(index%5==0){
            num=index-5*(parseInt(index/5)-1)
          }else{
            num=index-5*(parseInt(index/5))
          }
          name='[关联字段'+num+']'
          console.log(name)
        }else{
          name='[检核字段'+index+']'
        }
        var matches = [];
        while (cursor.findNext()) {
          matches.push({ from: cursor.from(), to: cursor.to() });
        }
        matches.map(item=>{
          let pos = {line:item.from.line,ch:item.from.ch};
          let endPos ={line:item.from.line,ch:item.from.ch+exampleField.length};
          var dom =  document.createElement("span");
          dom.className = "example-field";
          dom.innerHTML = name;
          dom.data={};
          dom.data.id= exampleField;
          this.editor.markText(pos, endPos, {
            replacedWith: dom,
          });
        })

      }

      nameZh = "exampleParam";
      for(let index=1;index<=2;index++){
        let exampleField = nameZh+index;
        var cursor = this.editor.getSearchCursor(exampleField);
        var matches = [];
        while (cursor.findNext()) {
          matches.push({ from: cursor.from(), to: cursor.to() });
        }
        matches.map(item=>{
          let pos = {line:item.from.line,ch:item.from.ch};
          let endPos ={line:item.from.line,ch:item.from.ch+exampleField.length};
          var dom =  document.createElement("span");
          dom.className = "example-param";
          dom.innerHTML = '[示例变量'+index+']';
          dom.data={};
          dom.data.id= exampleField;
          this.editor.markText(pos, endPos, {
            replacedWith: dom,
          });
        })
      }
      nameZh = "example_table_name";
      for(let index=1;index<=10;index++){
        let exampleTable = nameZh+index;
        var cursor = this.editor.getSearchCursor(exampleTable);
        var matches = [];
        while (cursor.findNext()) {
          matches.push({ from: cursor.from(), to: cursor.to() });
        }
        matches.map(item=>{
          let pos = {line:item.from.line,ch:item.from.ch};
          let endPos ={line:item.from.line,ch:item.from.ch+exampleTable.length};
          var dom =  document.createElement("span");
          if(index==1){
            dom.className = "example-table-check";
            dom.innerHTML = '[检核表]';
          }else{
            dom.className = "example-table-relation";
            dom.innerHTML = '[关联表]';
          }
          dom.data={};
          dom.data.id = exampleTable;
          this.editor.markText(pos, endPos, {
            replacedWith: dom,
          });
        })
      }
    },
    setlineReadOnly(){
      var dom = document.createElement("div");
      dom.className = '';
      dom.innerHTML = '' ;
      this.editor.markText({line: 0, ch: 0}, {line: this.line+1, ch: 0}, {readOnly: true,className: "gray-background"});
      for(let index=0;index<=this.line;index++){
        this.editor.addLineClass(index, "background", "gray-background");
      }
    },
    // 光标移到 前一位
    setCursor(){
      let cos = this.editor.getCursor();
      this.editor.setCursor({line:cos.line,ch:cos.ch-1});
      this.editor.focus()
    },
    /**
     * value赋值
     * @returns
     */
    setEditorValue(content){
      this.clearSql();
      this.editor.setValue(content);
    }
  }
}
</script>

<style>
.cm-keyword{
  color:red!important;
}
.CodeMirror{
  width:85%;
  height: 95%!important;
}
.example-field{
  color: #108ee9;
  /*margin: 5px;*/
  /*border: 1px solid #108ee9;*/
  /*padding: 0 4px;*/
}
.example-param{
  background-color:#fff;
  /*margin:5px;*/
  color: #FF9900;
  /*border: 1px solid #FF9900;*/
  /*padding: 0 4px;*/
}
.example-table-check{
  color: rgb(48, 189, 162);
  /*border: 1px solid rgb(48, 189, 162);*/
  /*margin:5px;*/
  /*padding: 0 4px;*/
}
.example-table-relation{
  color: #FF9900;
  /*border: 1px solid rgb(48, 189, 162);*/
  /*margin:5px;*/
  /*padding: 0 4px;*/
}
.gray-background{
  color: #333333 !important;
  background: lightgray;
}
</style>

