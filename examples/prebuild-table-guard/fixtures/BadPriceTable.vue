<template>
  <el-table class="price-detail-table" :data="priceList" :cell-style="customCellStyle">
    <el-table-column prop="serviceName" label="服务名称" class-name="price-detail-table__enum" />
    <el-table-column prop="basePrice" label="基础单价" align="right" />
    <el-table-column prop="remark" label="备注" class-name="price-detail-table__text" style="text-align: center" />
  </el-table>
</template>

<style scoped>
.price-detail-table :deep(.el-table__cell) {
  text-align: left;
  padding-top: 4px;
}
</style>
