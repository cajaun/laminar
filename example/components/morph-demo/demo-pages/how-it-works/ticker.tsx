import React from "react";
import { View } from "react-native";
import { Laminar } from "react-native-laminar";
import { DemoPageLayout, settingsRow, TeachingLabel } from "../shared";
import { TickerMechanism } from "../illustrations";
import type { DemoPageProps } from "../types";
import {
  useCyclicValueStoreSnapshot,
  useTickerMechanismDemoStore,
} from "../../use-demo-state";
import { useDemoTheme } from "../../demo-theme";

const PREVIEW_FONT_SIZE = 62;
const PREVIEW_HEIGHT = 78;

const previewContainerStyle = {
  alignSelf: "center",
  height: PREVIEW_HEIGHT,
  justifyContent: "center",
} as const;

type TickerMechanismStore = ReturnType<typeof useTickerMechanismDemoStore>;

const TickerPreview = React.memo(function TickerPreview({
  store,
}: {
  readonly store: TickerMechanismStore;
}) {
  const { value } = useCyclicValueStoreSnapshot(store);
  const theme = useDemoTheme();

  return (
    <>
      <View
        style={{
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: theme.accent,
          borderRadius: 16,
          paddingHorizontal: 20,
          height: PREVIEW_HEIGHT,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.teachingSurface,
        }}
      >
        <Laminar
          text={value}
          variant="number"
          numberMode="ticker"
          animationPreset="ticker"
          autoSize
          align="center"
          clipToBounds={false}
          containerStyle={previewContainerStyle}
          style={{
            color: theme.primary,
            fontFamily: "Sf-semibold",
            fontSize: PREVIEW_FONT_SIZE,
            lineHeight: PREVIEW_HEIGHT,
            fontVariant: ["tabular-nums"],
          }}
        />
      </View>
      <TeachingLabel>digits swap in place while their lanes slide</TeachingLabel>
      <TickerMechanism current={value} />
    </>
  );
});

function TickerPage({ height, width }: DemoPageProps) {
  const store = useTickerMechanismDemoStore();

  return (
    <DemoPageLayout
      height={height}
      width={width}
      fontSize={40}
      onReverse={store.previous}
      onMorph={store.next}
      preview={<TickerPreview store={store} />}
      settingsStore={store}
      renderStaticSettings={(theme) => (
        <>
          {settingsRow({ label: "Digits", value: "Swap in place", theme })}
          {settingsRow({ label: "New lanes", value: "Fade in", theme })}
          {settingsRow({ label: "Anchor", value: "Decimal point", theme })}
        </>
      )}
    />
  );
}

export const TickerMechanismDemoPage = React.memo(TickerPage);
