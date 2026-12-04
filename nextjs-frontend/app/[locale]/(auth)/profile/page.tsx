import ShopPage from "@/(shop)/shops/[[...slug]]/page";

type Params = Promise<{
    locale: string;
}>

export default async function Profile(props: { params: Params }) {
    return <ShopPage params={props.params} />;
}
