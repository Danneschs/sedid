import type { ReactNode } from "react";
import { cs } from "../../cs";
import { IconButton } from "../../shared/components/Controls";
import s from "./Message.module.css";

type MessageProps = {
	kind: "info" | "warn" | "error";
	children: ReactNode;
	action?: ReactNode;
	onClose?: () => void;
};

/** Message under the toolbar or in a zone. No border, distinguished by background. Close button only with onClose. */
export function Message({ kind, children, action, onClose }: MessageProps) {
	return (
		<div className={`${s.message} ${s[kind]}`} role={kind === "error" ? "alert" : "status"}>
			<p>{children}</p>
			{action}
			{onClose && <IconButton icon="close" label={cs.notices.close} className={s.close} onClick={onClose} />}
		</div>
	);
}
