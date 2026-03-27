<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import CameraCapture from './components/CameraCapture.vue'
import ImageUpload from './components/ImageUpload.vue'
import ResultDisplay from './components/ResultDisplay.vue'
import { recognizeGarbage } from './services/glm'

const selectedImage = ref(null)
const result = ref(null)
const loading = ref(false)
const errorMessage = ref('')

function revokePreview() {
  // 预览图使用 object URL，切换图片或离开页面时需要手动释放。
  if (selectedImage.value?.previewUrl) {
    URL.revokeObjectURL(selectedImage.value.previewUrl)
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    // GLM 接口接收图片内容时，这里把 File 统一转成 base64 data URL。
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('读取图片失败，请重试。'))
    reader.readAsDataURL(file)
  })
}

async function updateSelectedImage(file) {
  revokePreview()

  // 无论来源是上传还是拍照，进入识别前都统一成同一份数据结构。
  selectedImage.value = {
    file,
    previewUrl: URL.createObjectURL(file),
    dataUrl: await fileToDataUrl(file),
  }

  result.value = null
  errorMessage.value = ''
}

async function handleUpload(file) {
  await updateSelectedImage(file)
}

async function handleCapture(blob) {
  // 拍照结果先从blob包装成 File，这样后续流程可以和上传图片共用。
  const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' })
  await updateSelectedImage(file)
}

async function handleRecognize() {
  if (!selectedImage.value) {
    errorMessage.value = '请先上传图片或拍照。'
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    // 页面层只负责组织参数，实际请求细节下沉到 service 层。
    result.value = await recognizeGarbage({
      imageDataUrl: selectedImage.value.dataUrl,
      fileName: selectedImage.value.file.name,
    })
  } catch (error) {
    result.value = null
    errorMessage.value =
      error?.response?.data?.error?.message || error.message || '识别失败，请稍后再试。'
  } finally {
    loading.value = false
  }
}

function resetPage() {
  revokePreview()
  selectedImage.value = null
  result.value = null
  errorMessage.value = ''
}

onBeforeUnmount(() => {
  revokePreview()
})

const fileName = computed(() => selectedImage.value?.file?.name || '')
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>智能垃圾分类助手</h1>
      <p>上传图片、拍照识别垃圾类型</p>
    </header>

    <main class="page-content">
      <section class="action-panel">
        <ImageUpload @selected="handleUpload" />
        <CameraCapture @captured="handleCapture" />

        <div class="button-row action-footer">
          <button
            type="button"
            class="primary-button"
            :disabled="!selectedImage || loading"
            @click="handleRecognize"
          >
            {{ loading ? '识别中...' : '开始识别' }}
          </button>
          <button type="button" class="secondary-button" @click="resetPage">清空</button>
        </div>
      </section>

      <ResultDisplay
        :preview-url="selectedImage?.previewUrl || ''"
        :file-name="fileName"
        :loading="loading"
        :error-message="errorMessage"
        :result="result"
      />
    </main>
  </div>
</template>
