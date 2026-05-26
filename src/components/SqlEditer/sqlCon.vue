<template>
    <div>
      <el-dialog title="查看SQL" :visible.sync="sqlObj.open" width="800"
                 :append-to-body="true"
                 :modal-append-to-body="true"
                 :close-on-click-modal="false"
                 :modal="true">
          <div v-loading="loadingData" class="sql-con">
            <SQLEditor v-model="sqlCon" :disabled="disabled" ref="sqlEditor" style="height: 100%"></SQLEditor>
          </div>
          <div style="margin-right:10px;text-align: right">
            <el-button id="copySqlBtn" type="primary" size="small">复制SQL</el-button>
          </div>
      </el-dialog>
    </div>
</template>

<script>
import SheetRequestApi from '../../SheetRequestApi'
import SQLEditor from './SQLEditor'
import Clipboard from 'clipboard';
    export default {
      name: "sqlCon",
      components:{SQLEditor},
      props:{
        sqlObj: {   //是否展示"全部"复选框，只有多选时才有效
          type: Object,
          default () {
            return {}
          }
        }
      },
      data(){
        return {
           sqlCon:"",
           loadingData:false,
            disabled:true
        }
      },
      methods: {
        getSql() {
          const _this = this;
          let params = {};
          _this.loadingData = true;
          params.traceId = this.sqlObj.traceId;
          params.fieldInfo = this.sqlObj.fieldInfo;
          params.dataSourceInfo = this.sqlObj.dataSourceInfo;
          params.queryInfo = this.sqlObj.queryInfo;
          const {queryInfo} = params;
          if (!!queryInfo) {
            let finallyQueryInfo = [];
            queryInfo.forEach((item) => {
              const {values} = item;
              if (!!values && values.length > 0) {
                if (!!item.varExpr && item.varExpr.toLowerCase().includes("between")) {
                  finallyQueryInfo.push(...values.map((v,index) => {
                    if (typeof v === 'object') {
                      return {...item, ...v, varExpr: 0 === index ? 'between' : 'and'};
                    } else {
                      return {...item, dataValue: v, varExpr: 0 === index ? 'between' : 'and'};
                    }
                  }));
                } else {
                  if (typeof values[0] === 'object') {
                    finallyQueryInfo.push(...values.map((v, index) => {
                      return {...item, ...v};
                    }));
                  } else {
                    finallyQueryInfo.push({...item, dataValue: values.join(',')});
                  }
                }
              } else {
                finallyQueryInfo.push(item);
              }
            });
            params.queryInfo = finallyQueryInfo;
          }
          // SheetRequestApi.getSql(params).then(function (res) {
          //   if (res.data.result) {
          //     _this.sqlCon = res.data.data;
          //     _this.loadingData = false;
          //     console.log("获取到了吗", _this.sqlCon)
          //
          //   } else {
          //     _this.$message({type: "error", message: "保存失败：" + res.data.message, showClose: true});
          //     _this.loadingData = false;
          //   }
          // })
        }
      },
      watch:{
        sqlObj:{
          handler (newV, oldV) {
            if(newV.open){
              this.getSql()
            }
          },
          deep:true
        }
      },
      computed:{

      },
      mounted(){
        const clipboard = new Clipboard('#copySqlBtn', {
          text: () => this.sqlCon
        });
        clipboard.on('success', () => {
          this.$message({type: "success", showClose: true, message: '复制成功'});
        });
      }
    }
</script>

<style lang="scss">
.sql-con{
  height: 500px;
}
.vue-codemirror{
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
}
.CodeMirror{
  width: 100% !important;
  color: #171a1d;
  line-height: 22px;
  font-size: 12px;
  font-family: yahei;
}
</style>
