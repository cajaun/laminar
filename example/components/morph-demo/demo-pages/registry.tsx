import type { ComponentType } from "react";
import type { ExamplePageId } from "../demo-data";
import type { DemoPageProps } from "./types";
import {
  AnimationLayerDemoPage,
  AutoSizeDemoPage,
  MultiIconDemoPage,
  ReelStepMechanismDemoPage,
  SingleIconDemoPage,
  SlotsDemoPage,
  TextIdentityDemoPage,
  TickerMechanismDemoPage,
} from "./how-it-works";
import {
  ButtonDemoPage,
  ConfirmationDemoPage,
  EditorDemoPage,
  ReelStepDemoPage,
  NumberTickerDemoPage,
  NumbersDemoPage,
  SlotsExampleDemoPage,
  TransactionDemoPage,
  WordsDemoPage,
} from "./examples";
import { NumberTickerSliderDemoPage } from "@/components/number-ticker-slider";
import { NumberInputDemoPage } from "@/components/number-input";

export const demoPageComponents: Record<
  ExamplePageId,
  ComponentType<DemoPageProps>
> = {
  textIdentity: TextIdentityDemoPage,
  animationLayer: AnimationLayerDemoPage,
  autoSize: AutoSizeDemoPage,
  slotsMechanism: SlotsDemoPage,
  reelStepMechanism: ReelStepMechanismDemoPage,
  tickerMechanism: TickerMechanismDemoPage,
  singleIcon: SingleIconDemoPage,
  multiIcon: MultiIconDemoPage,
  editor: EditorDemoPage,
  words: WordsDemoPage,
  button: ButtonDemoPage,
  transaction: TransactionDemoPage,
  confirmation: ConfirmationDemoPage,
  numbers: NumbersDemoPage,
  slots: SlotsExampleDemoPage,
  reelStep: ReelStepDemoPage,
  numberTicker: NumberTickerDemoPage,
  numberTickerSlider: NumberTickerSliderDemoPage,
  numberInput: NumberInputDemoPage,
};
