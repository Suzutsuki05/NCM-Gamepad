<script lang="ts" setup>
import { ref, computed, onUnmounted } from "vue";
import { useInputCallback } from "@renderer/hooks/gamepad";
import { useDefaultInputHandlers } from "@renderer/hooks/focus";
import { provideFocusScope } from "@renderer/core/gamepad/focus/scope";
import focusManager from "@renderer/core/gamepad/focus/focusManager";
import {
  focusScopeId,
  modePrefixName,
  letterPrefixName,
  inputModeList,
} from "./config.data";
import {
  lowerCaseLetters,
  capitalLetters,
  numbers,
  otherCharacters,
} from "./letter.data";

const { inputCallback, unsubscribe } = useInputCallback(focusScopeId);
const defaultInputHandlers = useDefaultInputHandlers();

const inputModeKey = ref<string>("1"); // 当前输入方式

// 输入选项列表
const inputOptionList = computed(() => {
  const modeList = {
    "1": [...lowerCaseLetters, ...numbers], // 小写字母
    "2": [...capitalLetters, ...numbers], // 大写字母
    "3": [...otherCharacters], // 其他字符
  };
  return modeList?.[inputModeKey.value] || [];
});

inputCallback({
  ...defaultInputHandlers,
});

onUnmounted(() => {
  focusManager.removeScopeFocusResolver(focusScopeId);
  unsubscribe();
});

// 提供聚焦范围
provideFocusScope(focusScopeId);
</script>

<template>
  <div class="search">
    <div class="top">
      <div class="input-content-area">
        <Icon class="icon" name="search" size="75" />
        <div class="content">
          <span class="placeholder" v-if="true">
            艺人、歌曲、歌词以及更多内容
          </span>
          <span class="value" v-else></span>
        </div>
      </div>
    </div>
    <div class="bottom">
      <div class="input-area">
        <div class="input-mode-tabs-wrap">
          <PromptMark type="text" content="R3" />
          <div class="input-mode-tabs">
            <FocusItem
              class="input-mode-item"
              :class="{
                'input-mode-item-selected': inputModeKey === item.value,
              }"
              v-for="item in inputModeList"
              :key="item.value"
              :focus-id="modePrefixName + item.value"
            >
              {{ item.label }}
            </FocusItem>
          </div>
        </div>
        <div class="input-option-list">
          <FocusItem
            class="input-option-item"
            v-for="letter in inputOptionList"
            :key="letter"
            :focus-id="letterPrefixName + letter"
          >
            {{ letter }}
          </FocusItem>
        </div>
        <div class="opertaion">
          <div class="button">SPACE</div>
          <div class="button">BACK</div>
          <div class="button">CLEAR</div>
        </div>
      </div>
      <div class="result-area"></div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.search {
  min-height: var(--app-height, 100vh);
  padding-top: 80px;
  padding-left: 60px;
  position: relative;

  .top {
    width: 100%;
    margin-top: 40px;

    .input-content-area {
      display: flex;
      flex-direction: row;
      align-items: center;

      .icon {
        margin-right: 6px;
        fill: #9ba09c !important;
      }

      .content {
        color: #9ba09c;
        font-size: 55px;
        line-height: 100%;

        .placeholder {
        }

        .value {
        }
      }
    }
  }

  .bottom {
    width: 100%;
    display: flex;
    flex-direction: row;
    margin-top: 20px;

    .input-area {
      width: 290px;
      margin-right: 70px;

      .input-mode-tabs-wrap {
        position: relative;

        .input-mode-tabs {
          display: flex;
          flex-direction: row;
          align-items: center;
          border-radius: 9px;
          overflow: hidden;

          .input-mode-item {
            flex: 1;
            height: 35px;
            display: flex;
            justify-content: center;
            align-items: center;
            color: #9ba09c;
            font-size: 18px;
            font-weight: 500;
            background: #424444;
            border-left: 1px solid #575a59;

            &:first-child {
              border-left: none;
            }

            &-selected {
              color: #fff;
            }

            &.focused {
              color: #424444;
              background: #fff;
            }
          }
        }
      }

      .input-option-list {
        margin-top: 8px;
        display: grid;
        grid-template-columns: repeat(6, 1fr);

        .input-option-item {
          height: 50px;
          display: flex;
          justify-content: center;
          align-items: center;
          color: #fff;
          font-size: 26px;
          font-weight: 500;
          line-height: 100%;
          border-radius: 8px;

          &.focused {
            color: #424444;
            background: #fff;
          }
        }
      }

      .opertaion {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        margin-top: 6px;
        padding: 0 14px;

        .button {
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 16px;
          font-weight: 500;
          line-height: 100%;
        }
      }
    }

    .result-area {
      flex: 1;
      border: 1px solid red;
    }
  }
}
</style>
