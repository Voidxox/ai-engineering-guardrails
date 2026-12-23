<template>
  <el-table class="price-detail-table" :data="priceList">
    <el-table-column prop="serviceName" label="服务名称" class-name="price-detail-table__text" />
    <el-table-column prop="basePrice" label="基础单价" class-name="price-detail-table__amount" />
    <el-table-column prop="maxCount" label="人数上限" class-name="price-detail-table__number" />
    <el-table-column prop="statusText" label="状态" class-name="price-detail-table__enum" />
    <el-table-column label="操作" class-name="price-detail-table__action" />
  </el-table>
</template>

<style scoped>
.panel-header {
  margin-bottom: 12px;
}
</style>
