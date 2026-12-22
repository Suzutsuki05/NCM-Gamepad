<script lang="ts" setup>
import { albumItemPrefixName } from "../config.data";
import { mockDataList } from "../mock.data";
</script>

<template>
  <div class="album-list">
    <FocusItem
      class="album-item"
      v-for="(item, index) in mockDataList"
      :key="index"
      :focus-id="albumItemPrefixName + index"
    >
      <div class="left">
        <div class="num">{{ index + 1 }}</div>
        <div class="song">{{ item.title }}</div>
      </div>
      <div class="time">{{ item.time }}</div>
    </FocusItem>
  </div>
</template>

<style lang="less" scoped>
.album-list {
  height: auto;
  margin: 30px 24px 0;

  .album-item {
    height: 70px;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    margin-top: 3px;
    padding: 0 30px;
    border-radius: 10px;

    &:first-child {
      margin-top: 0;
    }

    &.focused {
      background: #fefefe;

      .num,
      .song,
      .time {
        color: #020202 !important;
      }
    }

    .left {
      display: flex;
      flex-direction: row;
      align-items: center;
      font-size: 21px;
      font-weight: 600;

      .num {
        color: #eeeef0;
        line-height: 100%;
      }

      .song {
        color: #eeeef0;
        margin-left: 18px;
        line-height: 100%;
      }
    }

    .time {
      color: #868588;
      font-size: 21px;
      font-weight: 600;
    }
  }
}
</style>
