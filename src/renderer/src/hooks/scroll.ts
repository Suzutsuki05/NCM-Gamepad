import focusManager from "@renderer/core/gamepad/focus/focusManager.js";
import { gamepadInput } from "@renderer/core/gamepad/input/inputManager";
import { getAppScale } from "@renderer/utils/style";
import { nextTick, onUnmounted, Ref, watch } from "vue";

interface PageVerticalScrollOptions {
  scopeId: string;
  scrollDecisionOffset?: number;
  scrollTargetId?: string;
  isTopRowFocus?: (focusId: string) => boolean;
}

// 垂直滚动 (让目标元素居中)
export const useVerticalScroll = () => {
  let verticalScrollAnimationId: number | undefined;

  // 使用可控时长的缓动动画滚动，避免浏览器原生 smooth 的动画时长不可调整
  const smoothScrollBy = (
    element: HTMLElement,
    distance: number,
    duration?: number,
  ) => {
    if (verticalScrollAnimationId !== undefined) {
      cancelAnimationFrame(verticalScrollAnimationId);
    }

    if (distance === 0) return;

    const startTop = element.scrollTop;
    const targetTop = startTop + distance;
    const startTime = performance.now();
    // 短距离快速响应，长距离适当延长，但避免动画拖得太久
    const animationDuration =
      duration ?? Math.min(520, Math.max(360, 280 + Math.abs(distance) * 0.25));

    const animate = (currentTime: number) => {
      const progress = Math.min(
        (currentTime - startTime) / animationDuration,
        1,
      );
      // easeOutCubic：快速响应，接近目标时柔和减速
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      element.scrollTop = startTop + (targetTop - startTop) * easedProgress;

      if (progress < 1) {
        verticalScrollAnimationId = requestAnimationFrame(animate);
      } else {
        verticalScrollAnimationId = undefined;
      }
    };

    verticalScrollAnimationId = requestAnimationFrame(animate);
  };

  /**
   * @param scrollDecisionOffset 滚动判定偏移量 (从屏幕中间开始，+向下偏移，-向上偏移)
   * @param scrollTargetId 滚动目标元素id
   */
  const verticalScroll = (
    scrollDecisionOffset: number = 0,
    scrollTargetId: string = "app-content",
  ) => {
    const appElement = document.getElementById(scrollTargetId);
    const targetFocusItem = focusManager.getCurrentElement();
    const targetRect = targetFocusItem?.getBoundingClientRect();
    const prevPressed = gamepadInput.getPrevPressed(); // 上一次触发的按键
    const scale = getAppScale();

    const targetCenter = (targetRect?.y ?? 0) + (targetRect?.height ?? 0) / 2;
    const windowCenter = window.innerHeight / 2;
    const judgmentHeight = windowCenter + scrollDecisionOffset; // 判定高度

    // 向下滚动
    if (targetCenter > judgmentHeight && prevPressed.has("down")) {
      if (appElement) {
        smoothScrollBy(
          appElement,
          (targetCenter - windowCenter - scrollDecisionOffset) / scale,
        );
      }
    }
    // 向上滚动
    else if (targetCenter < judgmentHeight && prevPressed.has("up")) {
      if (appElement) {
        smoothScrollBy(
          appElement,
          -(windowCenter - targetCenter + scrollDecisionOffset) / scale,
        );
      }
    }
  };

  // 滚动到顶部
  const verticalScrollToTop = (scrollTargetId: string = "app-content") => {
    const appElement = document.getElementById(scrollTargetId);
    if (!appElement) return;

    // 滚动剩余的所有滚动距离
    smoothScrollBy(appElement, -appElement.scrollTop);
  };

  return {
    verticalScroll,
    verticalScrollToTop,
  };
};

// 页面垂直滚动：统一处理页面内滚动和离开页面时的最后一次滚动
export const usePageVerticalScroll = ({
  scopeId,
  scrollDecisionOffset = 0,
  scrollTargetId = "app-content",
  isTopRowFocus, // 是不是第一排元素
}: PageVerticalScrollOptions) => {
  const { verticalScroll, verticalScrollToTop } = useVerticalScroll();

  const stop = watch(
    () => focusManager.currentFocusId.value,
    async (currentFocusId, previousFocusId) => {
      await nextTick();

      const currentScopeId = focusManager.getCurrentScopeId();
      const previousScopeId =
        focusManager.focusMap.get(previousFocusId)?.scopeId;
      const prevPressed = gamepadInput.getPrevPressed();

      const isInCurrentPage = currentScopeId === scopeId;

      if (!isInCurrentPage) return;

      const isCurrentTopRow = isTopRowFocus?.(currentFocusId) ?? false; // 当前焦点是不是第一排
      const wasPreviousTopRow = isTopRowFocus?.(previousFocusId) ?? false; // 上一个焦点是不是第一排

      // 从 TabBar 向下进入第一排时，不滚动页面
      if (
        isInCurrentPage &&
        isCurrentTopRow &&
        previousScopeId !== scopeId &&
        prevPressed.has("down")
      ) {
        return;
      }

      // 从第二排向上回到第一排时，直接回到页面顶部
      if (
        isInCurrentPage &&
        isCurrentTopRow &&
        !wasPreviousTopRow &&
        prevPressed.has("up")
      ) {
        verticalScrollToTop(scrollTargetId);
        return;
      }

      verticalScroll(scrollDecisionOffset, scrollTargetId);
    },
  );

  onUnmounted(stop);
};

// 水平滚动 (让目标元素居中)
export const useHorizontalScroll = () => {
  /**
   * @param scrollListRef 滚动列表Ref
   */
  const horizontalScroll = (scrollListRef: Ref<HTMLElement | null>) => {
    const prevPressed = gamepadInput.getPrevPressed(); // 上一次触发的按钮
    const targetFocusItem = scrollListRef.value?.querySelector(
      ".focused",
    ) as HTMLElement;

    if (!targetFocusItem) return;

    const scale = getAppScale();
    const windowCenter = window.innerWidth / 2;
    const targetRect = targetFocusItem.getBoundingClientRect();

    // 向右滚动
    if (prevPressed.has("right")) {
      scrollListRef.value?.scrollBy({
        left: (targetRect.left - windowCenter + targetRect.width / 2) / scale,
        behavior: "smooth",
      });
    }
    // 向左滚动
    else if (prevPressed.has("left")) {
      scrollListRef.value?.scrollBy({
        left: (targetRect.right - windowCenter - targetRect.width / 2) / scale,
        behavior: "smooth",
      });
    }
  };

  return {
    horizontalScroll,
  };
};
