<script setup>
// 结果组件只接收上层状态，不做任何业务计算。
defineProps({
  previewUrl: {
    type: String,
    default: '',
  },
  fileName: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  errorMessage: {
    type: String,
    default: '',
  },
  result: {
    type: Object,
    default: null,
  },
})
</script>

<template>
  <section class="result-card">
    <div class="section-title">
      <h2>识别结果</h2>
      <p>这里只展示识别所需的关键信息</p>
    </div>

    <div v-if="previewUrl" class="preview-box">
      <img :src="previewUrl" alt="预览图片" />
      <span>{{ fileName }}</span>
    </div>

    <div v-if="loading" class="state-box">
      <p>图片识别中，请稍候...</p>
    </div>

    <div v-else-if="errorMessage" class="state-box error">
      <p>{{ errorMessage }}</p>
    </div>

    <div v-else-if="result" class="result-box">
      <div class="result-item">
        <span>物品</span>
        <strong>{{ result.itemName }}</strong>
      </div>
      <div class="result-item">
        <span>分类</span>
        <strong>{{ result.category }}</strong>
      </div>
      <div class="result-item">
        <span>投放建议</span>
        <p>{{ result.advice }}</p>
      </div>
      <div class="result-item">
        <span>识别依据</span>
        <p>{{ result.reason }}</p>
      </div>
    </div>

    <div v-else class="state-box">
      <p>先上传图片或拍照，再点击开始识别。</p>
    </div>
  </section>
</template>
