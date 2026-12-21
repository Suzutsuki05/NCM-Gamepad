<script lang="ts" setup>
defineProps<{
  type: "text" | "icon";
  content: string;
}>();
</script>

<template>
  <div class="prompt-mark">
    <template v-if="type === 'text'">
      <div class="content">{{ content }}</div>
    </template>
    <template v-if="type === 'icon'">
      <div class="icon"></div>
    </template>
  </div>
</template>

<style lang="less" scoped>
.prompt-mark {
  width: 20px;
  height: 20px;
  background: #323252;
  border: 1px solid #747474;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  position: absolute;
  left: 0;
  top: 0;
  z-index: 1;
  transform: translateX(-50%) translateY(-50%);
  overflow: hidden;

  .content {
    color: #fff;
    font-size: 10px;
    font-weight: 600;
    line-height: 100%;
  }

  .icon {
  }
}
</style>
