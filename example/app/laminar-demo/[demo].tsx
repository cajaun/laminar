import { Stack, useLocalSearchParams } from "expo-router";
import { useWindowDimensions } from "react-native";
import {
  DemoDetailScreen,
  type ExamplePageId,
} from "@/components/morph-demo";
import { examplePages } from "@/components/morph-demo/demo-data";

// these pages draw their own header
const pagesWithOwnHeader: readonly ExamplePageId[] = [
  "numberTickerSlider",
  "numberInput",
];

export default function LaminarDemoRoute() {
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  const { width, height } = useWindowDimensions();
  const page =
    examplePages.find(({ id }) => id === demo) ??
    examplePages.find(({ id }) => id === "textIdentity");
  const pageId = (page?.id ?? "textIdentity") as ExamplePageId;

  return (
    <>
      <Stack.Screen
        options={{
          title: page?.label,
          headerShown: !pagesWithOwnHeader.includes(pageId),
        }}
      />
      <DemoDetailScreen pageId={pageId} width={width} height={height} />
    </>
  );
}
