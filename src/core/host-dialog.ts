/**
 * 宿主对话框的兼容入口。
 *
 * 思源从 issue #21987 起在插件 API 里导出 `openMobileSheetDialog`：移动端用宿主的
 * AdaptiveDialog 打开底部抽屉，桌面端仍是普通对话框。更早的宿主没有这个导出，
 * 直接调用会报错，所以这里先探测再回退到原来的 `new Dialog`，行为与升级前一致。
 *
 * `mobileSheet` 传 true 表示使用默认抽屉配置；不传或传 false 时保持普通对话框。
 */
import * as host from "siyuan";

type TDialog = InstanceType<typeof host.Dialog>;
type TDialogOptions = ConstructorParameters<typeof host.Dialog>[0];

export type TDialogCloseReason = "confirm" | "cancel" | "scrim" | "drag" | "back" | "escape" | "programmatic";

export interface IMobileSheetOptions {
    /** 初次打开时展开至可用高度，默认按内容和共享高度上限布局。 */
    initiallyExpanded?: boolean;
    /** 仅在移动端抽屉关闭前调用；返回或兑现为 false 时保留抽屉。 */
    beforeClose?: (reason: TDialogCloseReason) => boolean | Promise<boolean>;
}

type TOpenMobileSheetDialog = (options: TDialogOptions & {mobileSheet?: IMobileSheetOptions}) => TDialog;

interface IHostDialogApi {
    openMobileSheetDialog?: TOpenMobileSheetDialog;
}

/**
 * 打开对话框；宿主支持时由它决定移动端是否用底部抽屉。
 *
 * 宿主的 `openMobileSheetDialog` 在桌面端自己会退回普通对话框，插件不用再判断前端。
 * 旧宿主没有这个导出时这里探测为 undefined，回退到升级前的 `Dialog`。
 */
export function openDialog(
    options: TDialogOptions,
    mobileSheet?: boolean | IMobileSheetOptions,
): TDialog {
    const sheetOptions = mobileSheet === true ? {} : mobileSheet;
    if (!sheetOptions) {
        return new host.Dialog(options);
    }
    const factory = (host as IHostDialogApi).openMobileSheetDialog;
    if (typeof factory === "function") {
        return factory({...options, mobileSheet: sheetOptions});
    }
    return new host.Dialog(options);
}
