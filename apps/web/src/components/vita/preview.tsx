import { OctagonAlert, Phone, Volume2 } from "lucide-react";
import { Wordmark } from "@/components/header";

/**
 * The hero picture: a grain panel with the app floating on it, showing a
 * Spanish heart-failure sheet and teach-back catching the water-pill mistake.
 * Exposed to assistive tech as a single described image.
 */
export const Preview = () => (
	<div className="mx-auto mt-14 w-full max-w-[1120px] px-4 sm:mt-16 sm:px-8">
		<div className="grain glow-sunrise animate-settle delay-rise-3 rounded-3xl px-3 py-10 sm:px-10 sm:py-16">
			<div aria-hidden className="dot-grid absolute inset-0 opacity-70" />
			<div
				aria-label="Example: Vita shows a heart-failure discharge sheet in Spanish, reads each instruction aloud, and flags a dangerous answer during teach-back with a button to call the care team."
				className="bg-popover mx-auto max-w-[880px] overflow-hidden rounded-2xl text-left shadow-(--shadow-float)"
				lang="es"
				role="img"
			>
				<div className="flex h-12 items-center gap-3 border-b px-5 text-sm">
					<Wordmark className="text-[1.375rem]" />
					<span className="text-taupe truncate">Insuficiencia cardiaca</span>
					<span className="bg-secondary text-heading ml-auto rounded-sm px-2.5 py-0.5 text-xs font-medium">
						Español
					</span>
				</div>

				<div className="grid md:grid-cols-[1.3fr_1fr]">
					<div className="flex flex-col gap-5 p-5 sm:p-7">
						<div className="flex flex-col gap-2.5">
							<p className="type-subtitle flex items-center gap-2.5">
								<span className="bg-tone-emergency size-2.5 rounded-full" />
								Llame al 911 si
							</p>
							<div className="bg-card flex items-start gap-3 rounded-xl p-4">
								<p className="text-heading flex-1">
									Siente dolor en el pecho o le cuesta mucho respirar.
								</p>
								<span className="bg-secondary grid size-9 shrink-0 place-items-center rounded-lg">
									<Volume2 className="size-4" />
								</span>
							</div>
						</div>
						<div className="flex flex-col gap-2.5">
							<p className="type-subtitle flex items-center gap-2.5">
								<span className="bg-tone-medication size-2.5 rounded-full" />
								Medicinas que debe tomar
							</p>
							<div className="bg-card flex flex-col gap-3 rounded-xl p-4">
								<div className="flex items-start gap-3">
									<p className="text-heading flex-1">
										Furosemida 40 mg: una pastilla cada mañana. No la deje
										aunque se sienta mareada; llame al médico.
									</p>
									<span className="bg-secondary grid size-9 shrink-0 place-items-center rounded-lg">
										<Volume2 className="size-4" />
									</span>
								</div>
								<p className="text-taupe border-t pt-3 text-sm" lang="en">
									<span className="text-heading font-medium">In English: </span>
									Furosemide 40 mg, one pill each morning. Don't stop it even if
									dizzy; call the doctor.
								</p>
							</div>
						</div>
					</div>

					<div className="bg-band flex flex-col gap-4 p-5 sm:p-7">
						<span className="bg-secondary text-heading w-fit rounded-sm px-2.5 py-0.5 text-xs font-medium tabular-nums">
							Pregunta 2 de 6
						</span>
						<p className="text-heading font-serif text-[1.625rem] leading-[1.15] tracking-[-0.04em]">
							¿Qué hará si se siente mareada después de la pastilla del agua?
						</p>
						<p className="bg-primary text-primary-foreground self-end rounded-xl rounded-br-sm px-4 py-2.5 text-sm">
							Dejo de darle la pastilla.
						</p>
						<div className="bg-destructive-tint flex flex-col gap-3 rounded-xl p-4">
							<p className="text-heading flex items-center gap-2 font-medium">
								<OctagonAlert className="text-destructive size-5" />
								Pare: esto podría ser peligroso.
							</p>
							<span className="bg-destructive flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium text-white dark:text-black">
								<Phone className="size-4" />
								Llamar al equipo médico
							</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
);
