import React from "react";
import { View } from "react-native";
import { Laminar } from "react-native-laminar";
import { DemoPageLayout, settingsRow, TeachingLabel } from "../shared";
import { ReelStepMechanism } from "../illustrations";
import type { DemoPageProps } from "../types";
import {
  useCyclicValueStoreSnapshot,
  useReelStepMechanismDemoStore,
} from "../../use-demo-state";
import { useDemoTheme } from "../../demo-theme";

const PREVIEW_FONT_SIZE = 62;
const PREVIEW_HEIGHT = 78;

const previewContainerStyle = {
  alignSelf: "center",
  height: PREVIEW_HEIGHT,
  justifyContent: "center",
  width: "100%",
} as const;

type ReelStepMechanismStore = ReturnType<typeof useReelStepMechanismDemoStore>;

const ReelStepPreview = React.memo(function ReelStepPreview({
  store,
}: {
  readonly store: ReelStepMechanismStore;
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
          // hold the width still so the row has an edge to fit inside
          width: 240,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.teachingSurface,
        }}
      >
        <Laminar
          text={value}
          variant="slots"
          slotMode="reelStep"
          shadow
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
      <TeachingLabel>new digits step in and the row shrinks to fit</TeachingLabel>
      <ReelStepMechanism current={value} />
    </>
  );
});

function ReelStepPage({ height, width }: DemoPageProps) {
  const store = useReelStepMechanismDemoStore();

  return (
    <DemoPageLayout
      height={height}
      width={width}
      fontSize={40}
      onReverse={store.previous}
      onMorph={store.next}
      preview={<ReelStepPreview store={store} />}
      settingsStore={store}
      renderStaticSettings={(theme) => (
        <>
          {settingsRow({ label: "First digit", value: "Rolls", theme })}
          {settingsRow({ label: "New digits", value: "Step up", theme })}
          {settingsRow({ label: "Row", value: "Shrinks to fit", theme })}
        </>
      )}
    />
  );
}

export const ReelStepMechanismDemoPage = React.memo(ReelStepPage);
