<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue'

const emit = defineEmits(['captured'])

const videoRef = ref(null)
const stream = ref(null)
const isOpen = ref(false)
const errorMessage = ref('')

async function openCamera() {
  errorMessage.value = ''

  if (!navigator.mediaDevices?.getUserMedia) {
    errorMessage.value = '当前浏览器不支持摄像头，请改用上传图片。'
    return
  }

  closeCamera()

  try {
    stream.value = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false,
    })

    // 先切换显示状态，再等待 video 节点渲染完成后挂载流。
    isOpen.value = true
    await nextTick()

    if (!videoRef.value) {
      throw new Error('视频预览节点未创建。')
    }

    videoRef.value.srcObject = stream.value
    await videoRef.value.play()
  } catch {
    closeCamera()
    errorMessage.value = '摄像头打开失败，请检查权限或浏览器设置。'
  }
}

function closeCamera() {
  if (videoRef.value) {
    videoRef.value.pause()
    videoRef.value.srcObject = null
  }

  // 关闭所有 track，避免摄像头持续占用。
  if (stream.value) {
    stream.value.getTracks().forEach((track) => track.stop())
  }

  stream.value = null
  isOpen.value = false
}

async function capturePhoto() {
  if (!videoRef.value || !videoRef.value.videoWidth || !videoRef.value.videoHeight) {
    errorMessage.value = '当前没有可用的摄像头画面。'
    return
  }

  // 用 canvas 截取当前视频帧，再转成 JPEG blob 交给上层复用上传链路。
  const canvas = document.createElement('canvas')
  canvas.width = videoRef.value.videoWidth
  canvas.height = videoRef.value.videoHeight

  const context = canvas.getContext('2d')

  if (!context) {
    errorMessage.value = '当前浏览器无法完成拍照。'
    return
  }

  context.drawImage(videoRef.value, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.92)
  })

  if (!blob) {
    errorMessage.value = '拍照失败，请重试。'
    return
  }

  // 组件只负责产出图片，不直接参与识别请求。
  emit('captured', blob)
  closeCamera()
}

onBeforeUnmount(() => {
  closeCamera()
})
</script>

<template>
  <section class="input-card">
    <div class="section-title">
      <h2>拍照识别</h2>
      <p>打开摄像头后拍一张照片</p>
    </div>

    <div class="camera-box">
      <video v-show="isOpen" ref="videoRef" autoplay playsinline muted />
      <p v-show="!isOpen">适合直接拍塑料瓶、电池、餐盒这类单个物品。</p>
    </div>

    <div class="button-row">
      <button v-if="!isOpen" type="button" class="primary-button" @click="openCamera">
        开启摄像头
      </button>
      <template v-else>
        <button type="button" class="primary-button" @click="capturePhoto">拍照</button>
        <button type="button" class="secondary-button" @click="closeCamera">关闭</button>
      </template>
    </div>

    <p v-if="errorMessage" class="message error">{{ errorMessage }}</p>
  </section>
</template>
