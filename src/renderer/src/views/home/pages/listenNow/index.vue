<script lang="ts" setup>
import { onUnmounted } from "vue";
import { usePageVerticalScroll } from "@renderer/hooks/scroll.js";
import { useInputCallback } from "@renderer/hooks/gamepad";
import { useDefaultInputHandlers } from "@renderer/hooks/focus";
import { provideFocusScope } from "@renderer/core/gamepad/focus/scope";
import focusManager from "@renderer/core/gamepad/focus/focusManager.js";

import HorizontalScrollList from "@renderer/components/HorizontalScrollList/index.vue";
import RecommendCard from "../../components/RecommendCard/index.vue";
import Album from "../../components/Album/index.vue";
import { focusScopeId } from "./config.data";

const { inputCallback, unsubscribe } = useInputCallback(focusScopeId);
const defaultInputHandlers = useDefaultInputHandlers();

// 根据内容在页面中的位置判断当前焦点是否位于最顶部的一排
const isTopRowFocus = (focusId: string) => {
  const appElement = document.getElementById("app-content");
  const target = focusManager.focusMap.get(focusId)?.element;

  if (!appElement || !target || target.getClientRects().length === 0) {
    return false;
  }

  // 目标顶部实际距离
  const targetContentTop =
    target.getBoundingClientRect().top + appElement.scrollTop;

  // 收集所有可见元素顶部位置
  const visibleTargetTops = [...focusManager.focusMap.values()]
    .filter(
      (item) =>
        item.scopeId === focusScopeId &&
        item.element.getClientRects().length > 0,
    )
    .map(
      (item) => item.element.getBoundingClientRect().top + appElement.scrollTop,
    );

  // 最靠近顶部的元素
  const firstRowTop = Math.min(...visibleTargetTops);

  return (
    Number.isFinite(firstRowTop) &&
    Math.abs(targetContentTop - firstRowTop) < 10 // 10表示容差，在10范围内的被视为同一行
  );
};

usePageVerticalScroll({
  scopeId: focusScopeId,
  scrollDecisionOffset: -20,
  isTopRowFocus,
});

inputCallback({
  ...defaultInputHandlers,
});

onUnmounted(() => {
  unsubscribe();
});

// 提供聚焦范围
provideFocusScope(focusScopeId);
</script>

<template>
  <div class="listen-now">
    <!-- 精选推荐 -->
    <HorizontalScrollList
      :titleBeforeMoveUpValue="18"
      :titleMoveUpValue="10"
      :safeScaleTop="28"
      :safeScaleBottom="30"
    >
      <template #title>
        <ModuleTitle title="精选推荐" />
      </template>
      <RecommendCard
        v-for="index in 12"
        :key="index"
        :id="'a' + index.toString()"
      />
    </HorizontalScrollList>

    <!-- 推荐歌单 -->
    <HorizontalScrollList :titleBeforeMoveUpValue="12" :titleMoveUpValue="4">
      <template #title>
        <ModuleTitle title="推荐歌单" />
      </template>
      <Album v-for="index in 12" :key="index" :id="'b' + index.toString()" />
    </HorizontalScrollList>

    <!-- 最近播放 -->
    <HorizontalScrollList :titleBeforeMoveUpValue="12" :titleMoveUpValue="4">
      <template #title>
        <ModuleTitle title="最近播放" />
      </template>
      <Album v-for="index in 12" :key="index" :id="'c' + index.toString()" />
    </HorizontalScrollList>

    <!-- TODO del -->
    <HorizontalScrollList :titleBeforeMoveUpValue="12" :titleMoveUpValue="4">
      <template #title>
        <ModuleTitle title="test1" />
      </template>
      <Album v-for="index in 12" :key="index" :id="'d' + index.toString()" />
    </HorizontalScrollList>

    <!-- TODO del -->
    <HorizontalScrollList :titleBeforeMoveUpValue="12" :titleMoveUpValue="4">
      <template #title>
        <ModuleTitle title="test2" />
      </template>
      <Album v-for="index in 12" :key="index" :id="'e' + index.toString()" />
    </HorizontalScrollList>

    <!-- 音乐回忆：你的历年热门歌曲 -->
    <HorizontalScrollList
      :titleBeforeMoveUpValue="18"
      :titleMoveUpValue="10"
      :safeScaleTop="28"
      :safeScaleBottom="30"
    >
      <template #title>
        <ModuleTitle title="音乐回忆：你的历年热门歌曲" />
      </template>
      <RecommendCard
        v-for="index in 12"
        :key="index"
        :id="'f' + index.toString()"
      />
    </HorizontalScrollList>
  </div>
</template>

<style lang="less" scoped>
.listen-now {
  padding-top: var(--home-top-safe-area);
  padding-bottom: 95px;
}
</style>
