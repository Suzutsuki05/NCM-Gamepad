<script lang="ts" setup>
import { onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useInputCallback } from "@renderer/hooks/gamepad";
import { useDefaultInputHandlers } from "@renderer/hooks/focus";
import { usePageVerticalScroll } from "@renderer/hooks/scroll.js";
import focusManager from "@renderer/core/gamepad/focus/focusManager";

import cover from "@renderer/assets/image/cover.jpg";
import SongList from "./components/SongList.vue";
import AlbumList from "./components/AlbumList.vue";
import {
  focusScopeId,
  buttonPrefixName,
  subButtonPrefixName,
  albumItemPrefixName,
} from "./config.data";
import { provideFocusScope } from "@renderer/core/gamepad/focus/scope.js";

const defaultInputHandlers = useDefaultInputHandlers();
const { inputCallback, unsubscribe } = useInputCallback(focusScopeId, {
  global: true,
});

const route = useRoute();
const router = useRouter();

usePageVerticalScroll({
  scopeId: focusScopeId,
  scrollDecisionOffset: 112,
  scrollTargetId: "song-details-content",
});

const up = () => {
  // TODO 对接接口后用这种方式
  // const firstSongId = songs.value[0]?.id;
  // const firstSongFocusId = `${albumItemPrefixName}${firstSongId}`;

  const currentFocusId = focusManager.getCurrentFocusId();
  const firstAlbumItemId = `${albumItemPrefixName}0`;

  // 重新聚焦给“开始播放”
  if (currentFocusId === firstAlbumItemId) {
    focusManager.setFocus(`${buttonPrefixName}play`, focusScopeId);
    return;
  }

  // TODO 解决空间导航可以删
  // 修复操作按钮按上会跳到别的按钮的问题
  if (currentFocusId.startsWith(buttonPrefixName)) {
    return;
  }

  focusManager.move("up");
};

const down = () => {
  const currentFocusId = focusManager.getCurrentFocusId();
  const firstAlbumItemId = `${albumItemPrefixName}0`;

  // 从操作列表强行聚焦到“歌曲列表”中
  if (currentFocusId.startsWith(buttonPrefixName)) {
    focusManager.setFocus(firstAlbumItemId, focusScopeId);
    return;
  }

  focusManager.move("down");
};

const back = () => {
  router.back();
};

inputCallback({
  ...defaultInputHandlers,
  up,
  down,
  back,
});

onMounted(() => {
  focusManager.setFocus(`${buttonPrefixName}play`, focusScopeId);
});

onUnmounted(() => {
  unsubscribe();
});

// 提供聚焦范围
provideFocusScope(focusScopeId);
</script>

<template>
  <div class="song-details">
    <!-- 封面 -->
    <div class="cover-wrap">
      <div class="cover cover-shadow">
        <img :src="cover" />
      </div>
    </div>
    <!-- 内容 -->
    <div class="content" id="song-details-content">
      <div class="info">
        <span class="title">two</span>
        <span class="singer">鹿乃</span>
        <span class="introduction">
          ボカロオリジナル楽曲をアコースティックアレンジカバーした同人アルバム第2段！
        </span>
      </div>
      <div class="operation">
        <div class="left">
          <FocusItem
            class="button button-play"
            :focus-id="buttonPrefixName + 'play'"
          >
            <Icon
              class="icon"
              name="play"
              size="15"
              style="margin-right: 5px"
            />
            <span>播放</span>
          </FocusItem>
          <FocusItem
            class="button button-random-play"
            :focus-id="buttonPrefixName + 'random-play'"
          >
            <Icon
              class="icon"
              name="play-random"
              size="23"
              style="margin-right: 4px"
            />
            <span>随机播放</span>
          </FocusItem>
        </div>
        <div class="right">
          <FocusItem
            class="button"
            :focus-id="subButtonPrefixName + '1'"
          ></FocusItem>
          <FocusItem
            class="button"
            :focus-id="subButtonPrefixName + '2'"
          ></FocusItem>
        </div>
      </div>
      <!-- 专辑列表 -->
      <template v-if="true">
        <AlbumList />
      </template>
      <!-- 歌曲列表 -->
      <template v-else>
        <SongList />
      </template>
    </div>
  </div>
</template>

<style lang="less" scoped>
@scale-button: 1.12; // 图片缩放倍数

.song-details {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: row;
  background: var(--background-color);
  padding-left: 54px;

  .cover-wrap {
    display: flex;
    flex: 0 0 auto;
    padding-top: 75px;

    .cover {
      width: 443px;
      height: 443px;
      border-radius: 10px;
      overflow: hidden;
      flex-shrink: 0;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
  }

  .content {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    padding-top: 76px;
    padding-bottom: 20px;
    overflow: scroll;
    scrollbar-width: none;

    .info {
      display: flex;
      flex-direction: column;
      color: #888387;
      padding: 0 54px;

      .title {
        font-size: 52px;
        font-weight: 600;
        line-height: 100%;
        display: flex;
        flex-direction: row;
        align-items: center;
      }

      .singer {
        margin-top: 12px;
        font-size: 20px;
        font-weight: 500;
        line-height: 100%;
      }

      .introduction {
        margin-top: 32px;
        font-size: 20px;
        font-weight: 500;
        line-height: 100%;
      }
    }

    .operation {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      margin-top: 42px;
      padding: 0 54px;

      .left,
      .right {
        display: flex;
        flex-direction: row;
        align-items: center;
      }

      .left {
        .button {
          width: 142px;
          height: 44px;
          margin-left: 16px;
          display: flex;
          justify-content: center;
          align-items: center;
          color: #ececec;
          font-size: 20px;
          font-weight: 600;
          border-radius: 8px;
          background: #828282;
          transition: all var(--transition-duration);

          &:first-child {
            margin-left: 0;
          }

          &-play {
          }

          &-random-play {
          }

          &.focused {
            color: #020202;
            background: #fefefe;
            transform: scale(@scale-button);
            box-shadow:
              0 10px 30px rgba(0, 0, 0, 0.35),
              0 4px 10px rgba(0, 0, 0, 0.2);

            .icon {
              fill: #020202 !important;
            }
          }

          .icon {
            fill: #ececec !important;
          }
        }
      }

      .right {
        .button {
          width: 44px;
          height: 44px;
          margin-left: 16px;
          overflow: hidden;
          border-radius: 50%;
          background: #515151;

          &:first-child {
            margin-left: 0;
          }

          &.focused {
            border: 1px solid red;
          }
        }
      }
    }
  }
}
</style>
