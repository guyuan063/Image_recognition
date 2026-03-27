<script setup>
const emit = defineEmits(['selected'])

function handleChange(event) {
  const file = event.target.files?.[0]

  if (file) {
    // 上传组件不保留文件状态，只把文件向上抛给 App 统一处理。
    emit('selected', file)
  }
}
</script>

<template>
  <section class="input-card">
    <div class="section-title">
      <h2>上传图片</h2>
      <p>选择本地图片后开始识别</p>
    </div>

    <label class="upload-box">
      <input type="file" accept="image/*" @change="handleChange" />
      <span>点击选择图片</span>
    </label>
  </section>
</template>
