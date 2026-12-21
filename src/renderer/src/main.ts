import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "./assets/css/global.less";
import "@renderer/assets/iconfont/iconfont";
import Icon from "@renderer/components/Icon/index.vue";
import FocusItem from "@renderer/components/FocusItem/index.vue";
import ModuleTitle from "@renderer/components/ModuleTitle/index.vue";
import PromptMark from "@renderer/components/PromptMark/index.vue";

const components = [
  { name: "Icon", component: Icon }, // 图标
  { name: "PromptMark", component: PromptMark }, // 提示手柄按钮角标
  { name: "FocusItem", component: FocusItem }, // 可聚焦项
  { name: "ModuleTitle", component: ModuleTitle }, // 模块标题
];

const app = createApp(App);

app.use(router);
components.forEach((item) => {
  app.component(item.name, item.component);
});
app.mount("#app");
