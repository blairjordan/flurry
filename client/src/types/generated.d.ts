import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
const defaultOptions = {} as const;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  BigFloat: { input: any; output: any; }
  BigInt: { input: any; output: any; }
  Cursor: { input: any; output: any; }
  Datetime: { input: any; output: any; }
  JSON: { input: any; output: any; }
};

/** A filter to be used against BigFloat fields. All fields are combined with a logical ‘and.’ */
export type BigFloatFilter = {
  /** Not equal to the specified value, treating null like an ordinary value. */
  distinctFrom?: InputMaybe<Scalars['BigFloat']['input']>;
  /** Equal to the specified value. */
  equalTo?: InputMaybe<Scalars['BigFloat']['input']>;
  /** Greater than the specified value. */
  greaterThan?: InputMaybe<Scalars['BigFloat']['input']>;
  /** Greater than or equal to the specified value. */
  greaterThanOrEqualTo?: InputMaybe<Scalars['BigFloat']['input']>;
  /** Included in the specified list. */
  in?: InputMaybe<Array<Scalars['BigFloat']['input']>>;
  /** Is null (if `true` is specified) or is not null (if `false` is specified). */
  isNull?: InputMaybe<Scalars['Boolean']['input']>;
  /** Less than the specified value. */
  lessThan?: InputMaybe<Scalars['BigFloat']['input']>;
  /** Less than or equal to the specified value. */
  lessThanOrEqualTo?: InputMaybe<Scalars['BigFloat']['input']>;
  /** Equal to the specified value, treating null like an ordinary value. */
  notDistinctFrom?: InputMaybe<Scalars['BigFloat']['input']>;
  /** Not equal to the specified value. */
  notEqualTo?: InputMaybe<Scalars['BigFloat']['input']>;
  /** Not included in the specified list. */
  notIn?: InputMaybe<Array<Scalars['BigFloat']['input']>>;
};

/** A filter to be used against BigInt fields. All fields are combined with a logical ‘and.’ */
export type BigIntFilter = {
  /** Not equal to the specified value, treating null like an ordinary value. */
  distinctFrom?: InputMaybe<Scalars['BigInt']['input']>;
  /** Equal to the specified value. */
  equalTo?: InputMaybe<Scalars['BigInt']['input']>;
  /** Greater than the specified value. */
  greaterThan?: InputMaybe<Scalars['BigInt']['input']>;
  /** Greater than or equal to the specified value. */
  greaterThanOrEqualTo?: InputMaybe<Scalars['BigInt']['input']>;
  /** Included in the specified list. */
  in?: InputMaybe<Array<Scalars['BigInt']['input']>>;
  /** Is null (if `true` is specified) or is not null (if `false` is specified). */
  isNull?: InputMaybe<Scalars['Boolean']['input']>;
  /** Less than the specified value. */
  lessThan?: InputMaybe<Scalars['BigInt']['input']>;
  /** Less than or equal to the specified value. */
  lessThanOrEqualTo?: InputMaybe<Scalars['BigInt']['input']>;
  /** Equal to the specified value, treating null like an ordinary value. */
  notDistinctFrom?: InputMaybe<Scalars['BigInt']['input']>;
  /** Not equal to the specified value. */
  notEqualTo?: InputMaybe<Scalars['BigInt']['input']>;
  /** Not included in the specified list. */
  notIn?: InputMaybe<Array<Scalars['BigInt']['input']>>;
};

/** A filter to be used against Boolean fields. All fields are combined with a logical ‘and.’ */
export type BooleanFilter = {
  /** Not equal to the specified value, treating null like an ordinary value. */
  distinctFrom?: InputMaybe<Scalars['Boolean']['input']>;
  /** Equal to the specified value. */
  equalTo?: InputMaybe<Scalars['Boolean']['input']>;
  /** Greater than the specified value. */
  greaterThan?: InputMaybe<Scalars['Boolean']['input']>;
  /** Greater than or equal to the specified value. */
  greaterThanOrEqualTo?: InputMaybe<Scalars['Boolean']['input']>;
  /** Included in the specified list. */
  in?: InputMaybe<Array<Scalars['Boolean']['input']>>;
  /** Is null (if `true` is specified) or is not null (if `false` is specified). */
  isNull?: InputMaybe<Scalars['Boolean']['input']>;
  /** Less than the specified value. */
  lessThan?: InputMaybe<Scalars['Boolean']['input']>;
  /** Less than or equal to the specified value. */
  lessThanOrEqualTo?: InputMaybe<Scalars['Boolean']['input']>;
  /** Equal to the specified value, treating null like an ordinary value. */
  notDistinctFrom?: InputMaybe<Scalars['Boolean']['input']>;
  /** Not equal to the specified value. */
  notEqualTo?: InputMaybe<Scalars['Boolean']['input']>;
  /** Not included in the specified list. */
  notIn?: InputMaybe<Array<Scalars['Boolean']['input']>>;
};

/** All input for the `createFeed` mutation. */
export type CreateFeedInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  feedName?: InputMaybe<Scalars['String']['input']>;
  isPublic?: InputMaybe<Scalars['Boolean']['input']>;
};

/** All input for the `createFeedItem` mutation. */
export type CreateFeedItemInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  feedId?: InputMaybe<Scalars['BigInt']['input']>;
  itemContent?: InputMaybe<Scalars['JSON']['input']>;
};

/** The output of our `createFeedItem` mutation. */
export type CreateFeedItemPayload = {
  __typename?: 'CreateFeedItemPayload';
  /**
   * The exact same `clientMutationId` that was provided in the mutation input,
   * unchanged and unused. May be used by a client to track mutations.
   */
  clientMutationId?: Maybe<Scalars['String']['output']>;
  /** Reads a single `Feed` that is related to this `FeedItem`. */
  feed?: Maybe<Feed>;
  feedItem?: Maybe<FeedItem>;
  /** An edge for our `FeedItem`. May be used by Relay 1. */
  feedItemEdge?: Maybe<FeedItemsEdge>;
  /** Our root query field type. Allows us to run any query from our mutation payload. */
  query?: Maybe<Query>;
};


/** The output of our `createFeedItem` mutation. */
export type CreateFeedItemPayloadFeedItemEdgeArgs = {
  orderBy?: InputMaybe<Array<FeedItemsOrderBy>>;
};

/** The output of our `createFeed` mutation. */
export type CreateFeedPayload = {
  __typename?: 'CreateFeedPayload';
  /**
   * The exact same `clientMutationId` that was provided in the mutation input,
   * unchanged and unused. May be used by a client to track mutations.
   */
  clientMutationId?: Maybe<Scalars['String']['output']>;
  feed?: Maybe<Feed>;
  /** An edge for our `Feed`. May be used by Relay 1. */
  feedEdge?: Maybe<FeedsEdge>;
  /** Reads a single `Player` that is related to this `Feed`. */
  player?: Maybe<Player>;
  /** Our root query field type. Allows us to run any query from our mutation payload. */
  query?: Maybe<Query>;
};


/** The output of our `createFeed` mutation. */
export type CreateFeedPayloadFeedEdgeArgs = {
  orderBy?: InputMaybe<Array<FeedsOrderBy>>;
};

/** A filter to be used against Datetime fields. All fields are combined with a logical ‘and.’ */
export type DatetimeFilter = {
  /** Not equal to the specified value, treating null like an ordinary value. */
  distinctFrom?: InputMaybe<Scalars['Datetime']['input']>;
  /** Equal to the specified value. */
  equalTo?: InputMaybe<Scalars['Datetime']['input']>;
  /** Greater than the specified value. */
  greaterThan?: InputMaybe<Scalars['Datetime']['input']>;
  /** Greater than or equal to the specified value. */
  greaterThanOrEqualTo?: InputMaybe<Scalars['Datetime']['input']>;
  /** Included in the specified list. */
  in?: InputMaybe<Array<Scalars['Datetime']['input']>>;
  /** Is null (if `true` is specified) or is not null (if `false` is specified). */
  isNull?: InputMaybe<Scalars['Boolean']['input']>;
  /** Less than the specified value. */
  lessThan?: InputMaybe<Scalars['Datetime']['input']>;
  /** Less than or equal to the specified value. */
  lessThanOrEqualTo?: InputMaybe<Scalars['Datetime']['input']>;
  /** Equal to the specified value, treating null like an ordinary value. */
  notDistinctFrom?: InputMaybe<Scalars['Datetime']['input']>;
  /** Not equal to the specified value. */
  notEqualTo?: InputMaybe<Scalars['Datetime']['input']>;
  /** Not included in the specified list. */
  notIn?: InputMaybe<Array<Scalars['Datetime']['input']>>;
};

export type Feed = Node & {
  __typename?: 'Feed';
  createdAt?: Maybe<Scalars['Datetime']['output']>;
  /** Reads and enables pagination through a set of `FeedItem`. */
  feedItems: FeedItemsConnection;
  id: Scalars['BigInt']['output'];
  isPublic: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  /** A globally unique identifier. Can be used in various places throughout the system to identify this single value. */
  nodeId: Scalars['ID']['output'];
  /** Reads a single `Player` that is related to this `Feed`. */
  player?: Maybe<Player>;
  playerId: Scalars['BigInt']['output'];
  /** Reads and enables pagination through a set of `PlayerSubscription`. */
  playerSubscriptions: PlayerSubscriptionsConnection;
  slug: Scalars['String']['output'];
};


export type FeedFeedItemsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<FeedItemCondition>;
  filter?: InputMaybe<FeedItemFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<FeedItemsOrderBy>>;
};


export type FeedPlayerSubscriptionsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PlayerSubscriptionCondition>;
  filter?: InputMaybe<PlayerSubscriptionFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PlayerSubscriptionsOrderBy>>;
};

/** A condition to be used against `Feed` object types. All fields are tested for equality and combined with a logical ‘and.’ */
export type FeedCondition = {
  /** Checks for equality with the object’s `createdAt` field. */
  createdAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `isPublic` field. */
  isPublic?: InputMaybe<Scalars['Boolean']['input']>;
  /** Checks for equality with the object’s `name` field. */
  name?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `playerId` field. */
  playerId?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `slug` field. */
  slug?: InputMaybe<Scalars['String']['input']>;
};

/** A filter to be used against `Feed` object types. All fields are combined with a logical ‘and.’ */
export type FeedFilter = {
  /** Checks for all expressions in this list. */
  and?: InputMaybe<Array<FeedFilter>>;
  /** Filter by the object’s `createdAt` field. */
  createdAt?: InputMaybe<DatetimeFilter>;
  /** Filter by the object’s `id` field. */
  id?: InputMaybe<BigIntFilter>;
  /** Filter by the object’s `isPublic` field. */
  isPublic?: InputMaybe<BooleanFilter>;
  /** Filter by the object’s `name` field. */
  name?: InputMaybe<StringFilter>;
  /** Negates the expression. */
  not?: InputMaybe<FeedFilter>;
  /** Checks for any expressions in this list. */
  or?: InputMaybe<Array<FeedFilter>>;
  /** Filter by the object’s `playerId` field. */
  playerId?: InputMaybe<BigIntFilter>;
  /** Filter by the object’s `slug` field. */
  slug?: InputMaybe<StringFilter>;
};

export type FeedItem = Node & {
  __typename?: 'FeedItem';
  content: Scalars['JSON']['output'];
  createdAt?: Maybe<Scalars['Datetime']['output']>;
  /** Reads a single `Feed` that is related to this `FeedItem`. */
  feed?: Maybe<Feed>;
  feedId: Scalars['BigInt']['output'];
  id: Scalars['BigInt']['output'];
  /** A globally unique identifier. Can be used in various places throughout the system to identify this single value. */
  nodeId: Scalars['ID']['output'];
};

/**
 * A condition to be used against `FeedItem` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type FeedItemCondition = {
  /** Checks for equality with the object’s `content` field. */
  content?: InputMaybe<Scalars['JSON']['input']>;
  /** Checks for equality with the object’s `createdAt` field. */
  createdAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `feedId` field. */
  feedId?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['BigInt']['input']>;
};

/** A filter to be used against `FeedItem` object types. All fields are combined with a logical ‘and.’ */
export type FeedItemFilter = {
  /** Checks for all expressions in this list. */
  and?: InputMaybe<Array<FeedItemFilter>>;
  /** Filter by the object’s `content` field. */
  content?: InputMaybe<JsonFilter>;
  /** Filter by the object’s `createdAt` field. */
  createdAt?: InputMaybe<DatetimeFilter>;
  /** Filter by the object’s `feedId` field. */
  feedId?: InputMaybe<BigIntFilter>;
  /** Filter by the object’s `id` field. */
  id?: InputMaybe<BigIntFilter>;
  /** Negates the expression. */
  not?: InputMaybe<FeedItemFilter>;
  /** Checks for any expressions in this list. */
  or?: InputMaybe<Array<FeedItemFilter>>;
};

/** A connection to a list of `FeedItem` values. */
export type FeedItemsConnection = {
  __typename?: 'FeedItemsConnection';
  /** A list of edges which contains the `FeedItem` and cursor to aid in pagination. */
  edges: Array<FeedItemsEdge>;
  /** A list of `FeedItem` objects. */
  nodes: Array<FeedItem>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  /** The count of *all* `FeedItem` you could get from the connection. */
  totalCount: Scalars['Int']['output'];
};

/** A `FeedItem` edge in the connection. */
export type FeedItemsEdge = {
  __typename?: 'FeedItemsEdge';
  /** A cursor for use in pagination. */
  cursor?: Maybe<Scalars['Cursor']['output']>;
  /** The `FeedItem` at the end of the edge. */
  node: FeedItem;
};

/** Methods to use when ordering `FeedItem`. */
export enum FeedItemsOrderBy {
  ContentAsc = 'CONTENT_ASC',
  ContentDesc = 'CONTENT_DESC',
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  FeedIdAsc = 'FEED_ID_ASC',
  FeedIdDesc = 'FEED_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

/** A connection to a list of `Feed` values. */
export type FeedsConnection = {
  __typename?: 'FeedsConnection';
  /** A list of edges which contains the `Feed` and cursor to aid in pagination. */
  edges: Array<FeedsEdge>;
  /** A list of `Feed` objects. */
  nodes: Array<Feed>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  /** The count of *all* `Feed` you could get from the connection. */
  totalCount: Scalars['Int']['output'];
};

/** A `Feed` edge in the connection. */
export type FeedsEdge = {
  __typename?: 'FeedsEdge';
  /** A cursor for use in pagination. */
  cursor?: Maybe<Scalars['Cursor']['output']>;
  /** The `Feed` at the end of the edge. */
  node: Feed;
};

/** Methods to use when ordering `Feed`. */
export enum FeedsOrderBy {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  IsPublicAsc = 'IS_PUBLIC_ASC',
  IsPublicDesc = 'IS_PUBLIC_DESC',
  NameAsc = 'NAME_ASC',
  NameDesc = 'NAME_DESC',
  Natural = 'NATURAL',
  PlayerIdAsc = 'PLAYER_ID_ASC',
  PlayerIdDesc = 'PLAYER_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  SlugAsc = 'SLUG_ASC',
  SlugDesc = 'SLUG_DESC'
}

/** A filter to be used against Int fields. All fields are combined with a logical ‘and.’ */
export type IntFilter = {
  /** Not equal to the specified value, treating null like an ordinary value. */
  distinctFrom?: InputMaybe<Scalars['Int']['input']>;
  /** Equal to the specified value. */
  equalTo?: InputMaybe<Scalars['Int']['input']>;
  /** Greater than the specified value. */
  greaterThan?: InputMaybe<Scalars['Int']['input']>;
  /** Greater than or equal to the specified value. */
  greaterThanOrEqualTo?: InputMaybe<Scalars['Int']['input']>;
  /** Included in the specified list. */
  in?: InputMaybe<Array<Scalars['Int']['input']>>;
  /** Is null (if `true` is specified) or is not null (if `false` is specified). */
  isNull?: InputMaybe<Scalars['Boolean']['input']>;
  /** Less than the specified value. */
  lessThan?: InputMaybe<Scalars['Int']['input']>;
  /** Less than or equal to the specified value. */
  lessThanOrEqualTo?: InputMaybe<Scalars['Int']['input']>;
  /** Equal to the specified value, treating null like an ordinary value. */
  notDistinctFrom?: InputMaybe<Scalars['Int']['input']>;
  /** Not equal to the specified value. */
  notEqualTo?: InputMaybe<Scalars['Int']['input']>;
  /** Not included in the specified list. */
  notIn?: InputMaybe<Array<Scalars['Int']['input']>>;
};

export type Item = Node & {
  __typename?: 'Item';
  description?: Maybe<Scalars['String']['output']>;
  id: Scalars['BigInt']['output'];
  itemKey: Scalars['String']['output'];
  name: Scalars['String']['output'];
  /** A globally unique identifier. Can be used in various places throughout the system to identify this single value. */
  nodeId: Scalars['ID']['output'];
  price?: Maybe<Scalars['BigFloat']['output']>;
  props?: Maybe<Scalars['JSON']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

/** A condition to be used against `Item` object types. All fields are tested for equality and combined with a logical ‘and.’ */
export type ItemCondition = {
  /** Checks for equality with the object’s `description` field. */
  description?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `itemKey` field. */
  itemKey?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `name` field. */
  name?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `price` field. */
  price?: InputMaybe<Scalars['BigFloat']['input']>;
  /** Checks for equality with the object’s `props` field. */
  props?: InputMaybe<Scalars['JSON']['input']>;
  /** Checks for equality with the object’s `type` field. */
  type?: InputMaybe<Scalars['String']['input']>;
};

/** A filter to be used against `Item` object types. All fields are combined with a logical ‘and.’ */
export type ItemFilter = {
  /** Checks for all expressions in this list. */
  and?: InputMaybe<Array<ItemFilter>>;
  /** Filter by the object’s `description` field. */
  description?: InputMaybe<StringFilter>;
  /** Filter by the object’s `id` field. */
  id?: InputMaybe<BigIntFilter>;
  /** Filter by the object’s `itemKey` field. */
  itemKey?: InputMaybe<StringFilter>;
  /** Filter by the object’s `name` field. */
  name?: InputMaybe<StringFilter>;
  /** Negates the expression. */
  not?: InputMaybe<ItemFilter>;
  /** Checks for any expressions in this list. */
  or?: InputMaybe<Array<ItemFilter>>;
  /** Filter by the object’s `price` field. */
  price?: InputMaybe<BigFloatFilter>;
  /** Filter by the object’s `props` field. */
  props?: InputMaybe<JsonFilter>;
  /** Filter by the object’s `type` field. */
  type?: InputMaybe<StringFilter>;
};

/** A connection to a list of `Item` values. */
export type ItemsConnection = {
  __typename?: 'ItemsConnection';
  /** A list of edges which contains the `Item` and cursor to aid in pagination. */
  edges: Array<ItemsEdge>;
  /** A list of `Item` objects. */
  nodes: Array<Item>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  /** The count of *all* `Item` you could get from the connection. */
  totalCount: Scalars['Int']['output'];
};

/** A `Item` edge in the connection. */
export type ItemsEdge = {
  __typename?: 'ItemsEdge';
  /** A cursor for use in pagination. */
  cursor?: Maybe<Scalars['Cursor']['output']>;
  /** The `Item` at the end of the edge. */
  node: Item;
};

/** Methods to use when ordering `Item`. */
export enum ItemsOrderBy {
  DescriptionAsc = 'DESCRIPTION_ASC',
  DescriptionDesc = 'DESCRIPTION_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  ItemKeyAsc = 'ITEM_KEY_ASC',
  ItemKeyDesc = 'ITEM_KEY_DESC',
  NameAsc = 'NAME_ASC',
  NameDesc = 'NAME_DESC',
  Natural = 'NATURAL',
  PriceAsc = 'PRICE_ASC',
  PriceDesc = 'PRICE_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  PropsAsc = 'PROPS_ASC',
  PropsDesc = 'PROPS_DESC',
  TypeAsc = 'TYPE_ASC',
  TypeDesc = 'TYPE_DESC'
}

/** A filter to be used against JSON fields. All fields are combined with a logical ‘and.’ */
export type JsonFilter = {
  /** Contained by the specified JSON. */
  containedBy?: InputMaybe<Scalars['JSON']['input']>;
  /** Contains the specified JSON. */
  contains?: InputMaybe<Scalars['JSON']['input']>;
  /** Contains all of the specified keys. */
  containsAllKeys?: InputMaybe<Array<Scalars['String']['input']>>;
  /** Contains any of the specified keys. */
  containsAnyKeys?: InputMaybe<Array<Scalars['String']['input']>>;
  /** Contains the specified key. */
  containsKey?: InputMaybe<Scalars['String']['input']>;
  /** Not equal to the specified value, treating null like an ordinary value. */
  distinctFrom?: InputMaybe<Scalars['JSON']['input']>;
  /** Equal to the specified value. */
  equalTo?: InputMaybe<Scalars['JSON']['input']>;
  /** Greater than the specified value. */
  greaterThan?: InputMaybe<Scalars['JSON']['input']>;
  /** Greater than or equal to the specified value. */
  greaterThanOrEqualTo?: InputMaybe<Scalars['JSON']['input']>;
  /** Included in the specified list. */
  in?: InputMaybe<Array<Scalars['JSON']['input']>>;
  /** Is null (if `true` is specified) or is not null (if `false` is specified). */
  isNull?: InputMaybe<Scalars['Boolean']['input']>;
  /** Less than the specified value. */
  lessThan?: InputMaybe<Scalars['JSON']['input']>;
  /** Less than or equal to the specified value. */
  lessThanOrEqualTo?: InputMaybe<Scalars['JSON']['input']>;
  /** Equal to the specified value, treating null like an ordinary value. */
  notDistinctFrom?: InputMaybe<Scalars['JSON']['input']>;
  /** Not equal to the specified value. */
  notEqualTo?: InputMaybe<Scalars['JSON']['input']>;
  /** Not included in the specified list. */
  notIn?: InputMaybe<Array<Scalars['JSON']['input']>>;
};

export type ListenPayload = {
  __typename?: 'ListenPayload';
  /** Our root query field type. Allows us to run any query from our subscription payload. */
  query?: Maybe<Query>;
  relatedNode?: Maybe<Node>;
  relatedNodeId?: Maybe<Scalars['ID']['output']>;
};

export type Marker = Node & {
  __typename?: 'Marker';
  id: Scalars['BigInt']['output'];
  /** A globally unique identifier. Can be used in various places throughout the system to identify this single value. */
  nodeId: Scalars['ID']['output'];
  /** Reads and enables pagination through a set of `PlayerMarker`. */
  playerMarkers: PlayerMarkersConnection;
  props?: Maybe<Scalars['JSON']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};


export type MarkerPlayerMarkersArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PlayerMarkerCondition>;
  filter?: InputMaybe<PlayerMarkerFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PlayerMarkersOrderBy>>;
};

/** A condition to be used against `Marker` object types. All fields are tested for equality and combined with a logical ‘and.’ */
export type MarkerCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `props` field. */
  props?: InputMaybe<Scalars['JSON']['input']>;
  /** Checks for equality with the object’s `type` field. */
  type?: InputMaybe<Scalars['String']['input']>;
};

/** A filter to be used against `Marker` object types. All fields are combined with a logical ‘and.’ */
export type MarkerFilter = {
  /** Checks for all expressions in this list. */
  and?: InputMaybe<Array<MarkerFilter>>;
  /** Filter by the object’s `id` field. */
  id?: InputMaybe<BigIntFilter>;
  /** Negates the expression. */
  not?: InputMaybe<MarkerFilter>;
  /** Checks for any expressions in this list. */
  or?: InputMaybe<Array<MarkerFilter>>;
  /** Filter by the object’s `props` field. */
  props?: InputMaybe<JsonFilter>;
  /** Filter by the object’s `type` field. */
  type?: InputMaybe<StringFilter>;
};

/** A connection to a list of `Marker` values. */
export type MarkersConnection = {
  __typename?: 'MarkersConnection';
  /** A list of edges which contains the `Marker` and cursor to aid in pagination. */
  edges: Array<MarkersEdge>;
  /** A list of `Marker` objects. */
  nodes: Array<Marker>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  /** The count of *all* `Marker` you could get from the connection. */
  totalCount: Scalars['Int']['output'];
};

/** A `Marker` edge in the connection. */
export type MarkersEdge = {
  __typename?: 'MarkersEdge';
  /** A cursor for use in pagination. */
  cursor?: Maybe<Scalars['Cursor']['output']>;
  /** The `Marker` at the end of the edge. */
  node: Marker;
};

/** Methods to use when ordering `Marker`. */
export enum MarkersOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  PropsAsc = 'PROPS_ASC',
  PropsDesc = 'PROPS_DESC',
  TypeAsc = 'TYPE_ASC',
  TypeDesc = 'TYPE_DESC'
}

/** The root mutation type which contains root level fields which mutate data. */
export type Mutation = {
  __typename?: 'Mutation';
  /** Create a new feed for the current player, optionally making it public */
  createFeed?: Maybe<CreateFeedPayload>;
  /** Create a new item in a feed owned by the current player */
  createFeedItem?: Maybe<CreateFeedItemPayload>;
  /** Subscribe the current player to a feed by its slug */
  subscribeFeed?: Maybe<SubscribeFeedPayload>;
};


/** The root mutation type which contains root level fields which mutate data. */
export type MutationCreateFeedArgs = {
  input: CreateFeedInput;
};


/** The root mutation type which contains root level fields which mutate data. */
export type MutationCreateFeedItemArgs = {
  input: CreateFeedItemInput;
};


/** The root mutation type which contains root level fields which mutate data. */
export type MutationSubscribeFeedArgs = {
  input: SubscribeFeedInput;
};

/** An object with a globally unique `ID`. */
export type Node = {
  /** A globally unique identifier. Can be used in various places throughout the system to identify this single value. */
  nodeId: Scalars['ID']['output'];
};

/** Information about pagination in a connection. */
export type PageInfo = {
  __typename?: 'PageInfo';
  /** When paginating forwards, the cursor to continue. */
  endCursor?: Maybe<Scalars['Cursor']['output']>;
  /** When paginating forwards, are there more items? */
  hasNextPage: Scalars['Boolean']['output'];
  /** When paginating backwards, are there more items? */
  hasPreviousPage: Scalars['Boolean']['output'];
  /** When paginating backwards, the cursor to continue. */
  startCursor?: Maybe<Scalars['Cursor']['output']>;
};

export type Pet = Node & {
  __typename?: 'Pet';
  id: Scalars['BigInt']['output'];
  /** A globally unique identifier. Can be used in various places throughout the system to identify this single value. */
  nodeId: Scalars['ID']['output'];
  /** Reads and enables pagination through a set of `PlayerPet`. */
  playerPets: PlayerPetsConnection;
  spriteIndex: Scalars['Int']['output'];
};


export type PetPlayerPetsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PlayerPetCondition>;
  filter?: InputMaybe<PlayerPetFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PlayerPetsOrderBy>>;
};

/** A condition to be used against `Pet` object types. All fields are tested for equality and combined with a logical ‘and.’ */
export type PetCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `spriteIndex` field. */
  spriteIndex?: InputMaybe<Scalars['Int']['input']>;
};

/** A filter to be used against `Pet` object types. All fields are combined with a logical ‘and.’ */
export type PetFilter = {
  /** Checks for all expressions in this list. */
  and?: InputMaybe<Array<PetFilter>>;
  /** Filter by the object’s `id` field. */
  id?: InputMaybe<BigIntFilter>;
  /** Negates the expression. */
  not?: InputMaybe<PetFilter>;
  /** Checks for any expressions in this list. */
  or?: InputMaybe<Array<PetFilter>>;
  /** Filter by the object’s `spriteIndex` field. */
  spriteIndex?: InputMaybe<IntFilter>;
};

/** A connection to a list of `Pet` values. */
export type PetsConnection = {
  __typename?: 'PetsConnection';
  /** A list of edges which contains the `Pet` and cursor to aid in pagination. */
  edges: Array<PetsEdge>;
  /** A list of `Pet` objects. */
  nodes: Array<Pet>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  /** The count of *all* `Pet` you could get from the connection. */
  totalCount: Scalars['Int']['output'];
};

/** A `Pet` edge in the connection. */
export type PetsEdge = {
  __typename?: 'PetsEdge';
  /** A cursor for use in pagination. */
  cursor?: Maybe<Scalars['Cursor']['output']>;
  /** The `Pet` at the end of the edge. */
  node: Pet;
};

/** Methods to use when ordering `Pet`. */
export enum PetsOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  SpriteIndexAsc = 'SPRITE_INDEX_ASC',
  SpriteIndexDesc = 'SPRITE_INDEX_DESC'
}

export type Player = Node & {
  __typename?: 'Player';
  /** Reads and enables pagination through a set of `Feed`. */
  feeds: FeedsConnection;
  id: Scalars['BigInt']['output'];
  meta?: Maybe<Scalars['JSON']['output']>;
  /** A globally unique identifier. Can be used in various places throughout the system to identify this single value. */
  nodeId: Scalars['ID']['output'];
  /** Reads and enables pagination through a set of `PlayerMarker`. */
  playerMarkers: PlayerMarkersConnection;
  /** Reads and enables pagination through a set of `PlayerPet`. */
  playerPets: PlayerPetsConnection;
  /** Reads and enables pagination through a set of `PlayerSubscription`. */
  playerSubscriptions: PlayerSubscriptionsConnection;
  position?: Maybe<Scalars['JSON']['output']>;
  providerId?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['Datetime']['output']>;
  username: Scalars['String']['output'];
};


export type PlayerFeedsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<FeedCondition>;
  filter?: InputMaybe<FeedFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<FeedsOrderBy>>;
};


export type PlayerPlayerMarkersArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PlayerMarkerCondition>;
  filter?: InputMaybe<PlayerMarkerFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PlayerMarkersOrderBy>>;
};


export type PlayerPlayerPetsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PlayerPetCondition>;
  filter?: InputMaybe<PlayerPetFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PlayerPetsOrderBy>>;
};


export type PlayerPlayerSubscriptionsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PlayerSubscriptionCondition>;
  filter?: InputMaybe<PlayerSubscriptionFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PlayerSubscriptionsOrderBy>>;
};

/** A condition to be used against `Player` object types. All fields are tested for equality and combined with a logical ‘and.’ */
export type PlayerCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `meta` field. */
  meta?: InputMaybe<Scalars['JSON']['input']>;
  /** Checks for equality with the object’s `position` field. */
  position?: InputMaybe<Scalars['JSON']['input']>;
  /** Checks for equality with the object’s `providerId` field. */
  providerId?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `updatedAt` field. */
  updatedAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `username` field. */
  username?: InputMaybe<Scalars['String']['input']>;
};

/** A filter to be used against `Player` object types. All fields are combined with a logical ‘and.’ */
export type PlayerFilter = {
  /** Checks for all expressions in this list. */
  and?: InputMaybe<Array<PlayerFilter>>;
  /** Filter by the object’s `id` field. */
  id?: InputMaybe<BigIntFilter>;
  /** Filter by the object’s `meta` field. */
  meta?: InputMaybe<JsonFilter>;
  /** Negates the expression. */
  not?: InputMaybe<PlayerFilter>;
  /** Checks for any expressions in this list. */
  or?: InputMaybe<Array<PlayerFilter>>;
  /** Filter by the object’s `position` field. */
  position?: InputMaybe<JsonFilter>;
  /** Filter by the object’s `providerId` field. */
  providerId?: InputMaybe<StringFilter>;
  /** Filter by the object’s `updatedAt` field. */
  updatedAt?: InputMaybe<DatetimeFilter>;
  /** Filter by the object’s `username` field. */
  username?: InputMaybe<StringFilter>;
};

export type PlayerMarker = Node & {
  __typename?: 'PlayerMarker';
  /** Reads a single `Marker` that is related to this `PlayerMarker`. */
  marker?: Maybe<Marker>;
  markerId: Scalars['BigInt']['output'];
  /** A globally unique identifier. Can be used in various places throughout the system to identify this single value. */
  nodeId: Scalars['ID']['output'];
  /** Reads a single `Player` that is related to this `PlayerMarker`. */
  player?: Maybe<Player>;
  playerId: Scalars['BigInt']['output'];
  props?: Maybe<Scalars['JSON']['output']>;
};

/**
 * A condition to be used against `PlayerMarker` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type PlayerMarkerCondition = {
  /** Checks for equality with the object’s `markerId` field. */
  markerId?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `playerId` field. */
  playerId?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `props` field. */
  props?: InputMaybe<Scalars['JSON']['input']>;
};

/** A filter to be used against `PlayerMarker` object types. All fields are combined with a logical ‘and.’ */
export type PlayerMarkerFilter = {
  /** Checks for all expressions in this list. */
  and?: InputMaybe<Array<PlayerMarkerFilter>>;
  /** Filter by the object’s `markerId` field. */
  markerId?: InputMaybe<BigIntFilter>;
  /** Negates the expression. */
  not?: InputMaybe<PlayerMarkerFilter>;
  /** Checks for any expressions in this list. */
  or?: InputMaybe<Array<PlayerMarkerFilter>>;
  /** Filter by the object’s `playerId` field. */
  playerId?: InputMaybe<BigIntFilter>;
  /** Filter by the object’s `props` field. */
  props?: InputMaybe<JsonFilter>;
};

/** A connection to a list of `PlayerMarker` values. */
export type PlayerMarkersConnection = {
  __typename?: 'PlayerMarkersConnection';
  /** A list of edges which contains the `PlayerMarker` and cursor to aid in pagination. */
  edges: Array<PlayerMarkersEdge>;
  /** A list of `PlayerMarker` objects. */
  nodes: Array<PlayerMarker>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  /** The count of *all* `PlayerMarker` you could get from the connection. */
  totalCount: Scalars['Int']['output'];
};

/** A `PlayerMarker` edge in the connection. */
export type PlayerMarkersEdge = {
  __typename?: 'PlayerMarkersEdge';
  /** A cursor for use in pagination. */
  cursor?: Maybe<Scalars['Cursor']['output']>;
  /** The `PlayerMarker` at the end of the edge. */
  node: PlayerMarker;
};

/** Methods to use when ordering `PlayerMarker`. */
export enum PlayerMarkersOrderBy {
  MarkerIdAsc = 'MARKER_ID_ASC',
  MarkerIdDesc = 'MARKER_ID_DESC',
  Natural = 'NATURAL',
  PlayerIdAsc = 'PLAYER_ID_ASC',
  PlayerIdDesc = 'PLAYER_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  PropsAsc = 'PROPS_ASC',
  PropsDesc = 'PROPS_DESC'
}

export type PlayerPet = Node & {
  __typename?: 'PlayerPet';
  createdAt?: Maybe<Scalars['Datetime']['output']>;
  level: Scalars['Int']['output'];
  name?: Maybe<Scalars['String']['output']>;
  /** A globally unique identifier. Can be used in various places throughout the system to identify this single value. */
  nodeId: Scalars['ID']['output'];
  /** Reads a single `Pet` that is related to this `PlayerPet`. */
  pet?: Maybe<Pet>;
  petId: Scalars['BigInt']['output'];
  /** Reads a single `Player` that is related to this `PlayerPet`. */
  player?: Maybe<Player>;
  playerId: Scalars['BigInt']['output'];
  xp: Scalars['Int']['output'];
};

/**
 * A condition to be used against `PlayerPet` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type PlayerPetCondition = {
  /** Checks for equality with the object’s `createdAt` field. */
  createdAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `level` field. */
  level?: InputMaybe<Scalars['Int']['input']>;
  /** Checks for equality with the object’s `name` field. */
  name?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `petId` field. */
  petId?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `playerId` field. */
  playerId?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `xp` field. */
  xp?: InputMaybe<Scalars['Int']['input']>;
};

/** A filter to be used against `PlayerPet` object types. All fields are combined with a logical ‘and.’ */
export type PlayerPetFilter = {
  /** Checks for all expressions in this list. */
  and?: InputMaybe<Array<PlayerPetFilter>>;
  /** Filter by the object’s `createdAt` field. */
  createdAt?: InputMaybe<DatetimeFilter>;
  /** Filter by the object’s `level` field. */
  level?: InputMaybe<IntFilter>;
  /** Filter by the object’s `name` field. */
  name?: InputMaybe<StringFilter>;
  /** Negates the expression. */
  not?: InputMaybe<PlayerPetFilter>;
  /** Checks for any expressions in this list. */
  or?: InputMaybe<Array<PlayerPetFilter>>;
  /** Filter by the object’s `petId` field. */
  petId?: InputMaybe<BigIntFilter>;
  /** Filter by the object’s `playerId` field. */
  playerId?: InputMaybe<BigIntFilter>;
  /** Filter by the object’s `xp` field. */
  xp?: InputMaybe<IntFilter>;
};

/** A connection to a list of `PlayerPet` values. */
export type PlayerPetsConnection = {
  __typename?: 'PlayerPetsConnection';
  /** A list of edges which contains the `PlayerPet` and cursor to aid in pagination. */
  edges: Array<PlayerPetsEdge>;
  /** A list of `PlayerPet` objects. */
  nodes: Array<PlayerPet>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  /** The count of *all* `PlayerPet` you could get from the connection. */
  totalCount: Scalars['Int']['output'];
};

/** A `PlayerPet` edge in the connection. */
export type PlayerPetsEdge = {
  __typename?: 'PlayerPetsEdge';
  /** A cursor for use in pagination. */
  cursor?: Maybe<Scalars['Cursor']['output']>;
  /** The `PlayerPet` at the end of the edge. */
  node: PlayerPet;
};

/** Methods to use when ordering `PlayerPet`. */
export enum PlayerPetsOrderBy {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  LevelAsc = 'LEVEL_ASC',
  LevelDesc = 'LEVEL_DESC',
  NameAsc = 'NAME_ASC',
  NameDesc = 'NAME_DESC',
  Natural = 'NATURAL',
  PetIdAsc = 'PET_ID_ASC',
  PetIdDesc = 'PET_ID_DESC',
  PlayerIdAsc = 'PLAYER_ID_ASC',
  PlayerIdDesc = 'PLAYER_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  XpAsc = 'XP_ASC',
  XpDesc = 'XP_DESC'
}

export type PlayerSubscription = Node & {
  __typename?: 'PlayerSubscription';
  createdAt?: Maybe<Scalars['Datetime']['output']>;
  /** Reads a single `Feed` that is related to this `PlayerSubscription`. */
  feed?: Maybe<Feed>;
  feedId: Scalars['BigInt']['output'];
  /** A globally unique identifier. Can be used in various places throughout the system to identify this single value. */
  nodeId: Scalars['ID']['output'];
  /** Reads a single `Player` that is related to this `PlayerSubscription`. */
  player?: Maybe<Player>;
  playerId: Scalars['BigInt']['output'];
};

/**
 * A condition to be used against `PlayerSubscription` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type PlayerSubscriptionCondition = {
  /** Checks for equality with the object’s `createdAt` field. */
  createdAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `feedId` field. */
  feedId?: InputMaybe<Scalars['BigInt']['input']>;
  /** Checks for equality with the object’s `playerId` field. */
  playerId?: InputMaybe<Scalars['BigInt']['input']>;
};

/** A filter to be used against `PlayerSubscription` object types. All fields are combined with a logical ‘and.’ */
export type PlayerSubscriptionFilter = {
  /** Checks for all expressions in this list. */
  and?: InputMaybe<Array<PlayerSubscriptionFilter>>;
  /** Filter by the object’s `createdAt` field. */
  createdAt?: InputMaybe<DatetimeFilter>;
  /** Filter by the object’s `feedId` field. */
  feedId?: InputMaybe<BigIntFilter>;
  /** Negates the expression. */
  not?: InputMaybe<PlayerSubscriptionFilter>;
  /** Checks for any expressions in this list. */
  or?: InputMaybe<Array<PlayerSubscriptionFilter>>;
  /** Filter by the object’s `playerId` field. */
  playerId?: InputMaybe<BigIntFilter>;
};

/** A connection to a list of `PlayerSubscription` values. */
export type PlayerSubscriptionsConnection = {
  __typename?: 'PlayerSubscriptionsConnection';
  /** A list of edges which contains the `PlayerSubscription` and cursor to aid in pagination. */
  edges: Array<PlayerSubscriptionsEdge>;
  /** A list of `PlayerSubscription` objects. */
  nodes: Array<PlayerSubscription>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  /** The count of *all* `PlayerSubscription` you could get from the connection. */
  totalCount: Scalars['Int']['output'];
};

/** A `PlayerSubscription` edge in the connection. */
export type PlayerSubscriptionsEdge = {
  __typename?: 'PlayerSubscriptionsEdge';
  /** A cursor for use in pagination. */
  cursor?: Maybe<Scalars['Cursor']['output']>;
  /** The `PlayerSubscription` at the end of the edge. */
  node: PlayerSubscription;
};

/** Methods to use when ordering `PlayerSubscription`. */
export enum PlayerSubscriptionsOrderBy {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  FeedIdAsc = 'FEED_ID_ASC',
  FeedIdDesc = 'FEED_ID_DESC',
  Natural = 'NATURAL',
  PlayerIdAsc = 'PLAYER_ID_ASC',
  PlayerIdDesc = 'PLAYER_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

/** A connection to a list of `Player` values. */
export type PlayersConnection = {
  __typename?: 'PlayersConnection';
  /** A list of edges which contains the `Player` and cursor to aid in pagination. */
  edges: Array<PlayersEdge>;
  /** A list of `Player` objects. */
  nodes: Array<Player>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  /** The count of *all* `Player` you could get from the connection. */
  totalCount: Scalars['Int']['output'];
};

/** A `Player` edge in the connection. */
export type PlayersEdge = {
  __typename?: 'PlayersEdge';
  /** A cursor for use in pagination. */
  cursor?: Maybe<Scalars['Cursor']['output']>;
  /** The `Player` at the end of the edge. */
  node: Player;
};

/** Methods to use when ordering `Player`. */
export enum PlayersOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  MetaAsc = 'META_ASC',
  MetaDesc = 'META_DESC',
  Natural = 'NATURAL',
  PositionAsc = 'POSITION_ASC',
  PositionDesc = 'POSITION_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  ProviderIdAsc = 'PROVIDER_ID_ASC',
  ProviderIdDesc = 'PROVIDER_ID_DESC',
  UpdatedAtAsc = 'UPDATED_AT_ASC',
  UpdatedAtDesc = 'UPDATED_AT_DESC',
  UsernameAsc = 'USERNAME_ASC',
  UsernameDesc = 'USERNAME_DESC'
}

/** The root query type which gives access points into the data universe. */
export type Query = Node & {
  __typename?: 'Query';
  currentPlayerId?: Maybe<Scalars['BigInt']['output']>;
  currentPlayerProviderId?: Maybe<Scalars['String']['output']>;
  feed?: Maybe<Feed>;
  /** Reads a single `Feed` using its globally unique `ID`. */
  feedByNodeId?: Maybe<Feed>;
  feedByPlayerIdAndName?: Maybe<Feed>;
  feedItem?: Maybe<FeedItem>;
  /** Reads a single `FeedItem` using its globally unique `ID`. */
  feedItemByNodeId?: Maybe<FeedItem>;
  /** Reads and enables pagination through a set of `FeedItem`. */
  feedItems?: Maybe<FeedItemsConnection>;
  /** Reads and enables pagination through a set of `Feed`. */
  feeds?: Maybe<FeedsConnection>;
  item?: Maybe<Item>;
  /** Reads a single `Item` using its globally unique `ID`. */
  itemByNodeId?: Maybe<Item>;
  /** Reads and enables pagination through a set of `Item`. */
  items?: Maybe<ItemsConnection>;
  marker?: Maybe<Marker>;
  /** Reads a single `Marker` using its globally unique `ID`. */
  markerByNodeId?: Maybe<Marker>;
  /** Reads and enables pagination through a set of `Marker`. */
  markers?: Maybe<MarkersConnection>;
  /** Fetches an object given its globally unique `ID`. */
  node?: Maybe<Node>;
  /** The root query type must be a `Node` to work well with Relay 1 mutations. This just resolves to `query`. */
  nodeId: Scalars['ID']['output'];
  pet?: Maybe<Pet>;
  /** Reads a single `Pet` using its globally unique `ID`. */
  petByNodeId?: Maybe<Pet>;
  petBySpriteIndex?: Maybe<Pet>;
  /** Reads and enables pagination through a set of `Pet`. */
  pets?: Maybe<PetsConnection>;
  player?: Maybe<Player>;
  /** Reads a single `Player` using its globally unique `ID`. */
  playerByNodeId?: Maybe<Player>;
  playerByProviderId?: Maybe<Player>;
  playerMarker?: Maybe<PlayerMarker>;
  /** Reads a single `PlayerMarker` using its globally unique `ID`. */
  playerMarkerByNodeId?: Maybe<PlayerMarker>;
  /** Reads and enables pagination through a set of `PlayerMarker`. */
  playerMarkers?: Maybe<PlayerMarkersConnection>;
  playerPet?: Maybe<PlayerPet>;
  /** Reads a single `PlayerPet` using its globally unique `ID`. */
  playerPetByNodeId?: Maybe<PlayerPet>;
  /** Reads and enables pagination through a set of `PlayerPet`. */
  playerPets?: Maybe<PlayerPetsConnection>;
  playerSubscription?: Maybe<PlayerSubscription>;
  /** Reads a single `PlayerSubscription` using its globally unique `ID`. */
  playerSubscriptionByNodeId?: Maybe<PlayerSubscription>;
  /** Reads and enables pagination through a set of `PlayerSubscription`. */
  playerSubscriptions?: Maybe<PlayerSubscriptionsConnection>;
  /** Reads and enables pagination through a set of `Player`. */
  players?: Maybe<PlayersConnection>;
  /**
   * Exposes the root query type nested one level down. This is helpful for Relay 1
   * which can only query top level fields if they are in a particular form.
   */
  query: Query;
};


/** The root query type which gives access points into the data universe. */
export type QueryFeedArgs = {
  id: Scalars['BigInt']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryFeedByNodeIdArgs = {
  nodeId: Scalars['ID']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryFeedByPlayerIdAndNameArgs = {
  name: Scalars['String']['input'];
  playerId: Scalars['BigInt']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryFeedItemArgs = {
  id: Scalars['BigInt']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryFeedItemByNodeIdArgs = {
  nodeId: Scalars['ID']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryFeedItemsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<FeedItemCondition>;
  filter?: InputMaybe<FeedItemFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<FeedItemsOrderBy>>;
};


/** The root query type which gives access points into the data universe. */
export type QueryFeedsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<FeedCondition>;
  filter?: InputMaybe<FeedFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<FeedsOrderBy>>;
};


/** The root query type which gives access points into the data universe. */
export type QueryItemArgs = {
  id: Scalars['BigInt']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryItemByNodeIdArgs = {
  nodeId: Scalars['ID']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryItemsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<ItemCondition>;
  filter?: InputMaybe<ItemFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<ItemsOrderBy>>;
};


/** The root query type which gives access points into the data universe. */
export type QueryMarkerArgs = {
  id: Scalars['BigInt']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryMarkerByNodeIdArgs = {
  nodeId: Scalars['ID']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryMarkersArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<MarkerCondition>;
  filter?: InputMaybe<MarkerFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<MarkersOrderBy>>;
};


/** The root query type which gives access points into the data universe. */
export type QueryNodeArgs = {
  nodeId: Scalars['ID']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPetArgs = {
  id: Scalars['BigInt']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPetByNodeIdArgs = {
  nodeId: Scalars['ID']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPetBySpriteIndexArgs = {
  spriteIndex: Scalars['Int']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPetsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PetCondition>;
  filter?: InputMaybe<PetFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PetsOrderBy>>;
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerArgs = {
  id: Scalars['BigInt']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerByNodeIdArgs = {
  nodeId: Scalars['ID']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerByProviderIdArgs = {
  providerId: Scalars['String']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerMarkerArgs = {
  markerId: Scalars['BigInt']['input'];
  playerId: Scalars['BigInt']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerMarkerByNodeIdArgs = {
  nodeId: Scalars['ID']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerMarkersArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PlayerMarkerCondition>;
  filter?: InputMaybe<PlayerMarkerFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PlayerMarkersOrderBy>>;
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerPetArgs = {
  petId: Scalars['BigInt']['input'];
  playerId: Scalars['BigInt']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerPetByNodeIdArgs = {
  nodeId: Scalars['ID']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerPetsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PlayerPetCondition>;
  filter?: InputMaybe<PlayerPetFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PlayerPetsOrderBy>>;
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerSubscriptionArgs = {
  feedId: Scalars['BigInt']['input'];
  playerId: Scalars['BigInt']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerSubscriptionByNodeIdArgs = {
  nodeId: Scalars['ID']['input'];
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayerSubscriptionsArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PlayerSubscriptionCondition>;
  filter?: InputMaybe<PlayerSubscriptionFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PlayerSubscriptionsOrderBy>>;
};


/** The root query type which gives access points into the data universe. */
export type QueryPlayersArgs = {
  after?: InputMaybe<Scalars['Cursor']['input']>;
  before?: InputMaybe<Scalars['Cursor']['input']>;
  condition?: InputMaybe<PlayerCondition>;
  filter?: InputMaybe<PlayerFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Array<PlayersOrderBy>>;
};

/** A filter to be used against String fields. All fields are combined with a logical ‘and.’ */
export type StringFilter = {
  /** Not equal to the specified value, treating null like an ordinary value. */
  distinctFrom?: InputMaybe<Scalars['String']['input']>;
  /** Not equal to the specified value, treating null like an ordinary value (case-insensitive). */
  distinctFromInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Ends with the specified string (case-sensitive). */
  endsWith?: InputMaybe<Scalars['String']['input']>;
  /** Ends with the specified string (case-insensitive). */
  endsWithInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Equal to the specified value. */
  equalTo?: InputMaybe<Scalars['String']['input']>;
  /** Equal to the specified value (case-insensitive). */
  equalToInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Greater than the specified value. */
  greaterThan?: InputMaybe<Scalars['String']['input']>;
  /** Greater than the specified value (case-insensitive). */
  greaterThanInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Greater than or equal to the specified value. */
  greaterThanOrEqualTo?: InputMaybe<Scalars['String']['input']>;
  /** Greater than or equal to the specified value (case-insensitive). */
  greaterThanOrEqualToInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Included in the specified list. */
  in?: InputMaybe<Array<Scalars['String']['input']>>;
  /** Included in the specified list (case-insensitive). */
  inInsensitive?: InputMaybe<Array<Scalars['String']['input']>>;
  /** Contains the specified string (case-sensitive). */
  includes?: InputMaybe<Scalars['String']['input']>;
  /** Contains the specified string (case-insensitive). */
  includesInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Is null (if `true` is specified) or is not null (if `false` is specified). */
  isNull?: InputMaybe<Scalars['Boolean']['input']>;
  /** Less than the specified value. */
  lessThan?: InputMaybe<Scalars['String']['input']>;
  /** Less than the specified value (case-insensitive). */
  lessThanInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Less than or equal to the specified value. */
  lessThanOrEqualTo?: InputMaybe<Scalars['String']['input']>;
  /** Less than or equal to the specified value (case-insensitive). */
  lessThanOrEqualToInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Matches the specified pattern (case-sensitive). An underscore (_) matches any single character; a percent sign (%) matches any sequence of zero or more characters. */
  like?: InputMaybe<Scalars['String']['input']>;
  /** Matches the specified pattern (case-insensitive). An underscore (_) matches any single character; a percent sign (%) matches any sequence of zero or more characters. */
  likeInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Equal to the specified value, treating null like an ordinary value. */
  notDistinctFrom?: InputMaybe<Scalars['String']['input']>;
  /** Equal to the specified value, treating null like an ordinary value (case-insensitive). */
  notDistinctFromInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Does not end with the specified string (case-sensitive). */
  notEndsWith?: InputMaybe<Scalars['String']['input']>;
  /** Does not end with the specified string (case-insensitive). */
  notEndsWithInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Not equal to the specified value. */
  notEqualTo?: InputMaybe<Scalars['String']['input']>;
  /** Not equal to the specified value (case-insensitive). */
  notEqualToInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Not included in the specified list. */
  notIn?: InputMaybe<Array<Scalars['String']['input']>>;
  /** Not included in the specified list (case-insensitive). */
  notInInsensitive?: InputMaybe<Array<Scalars['String']['input']>>;
  /** Does not contain the specified string (case-sensitive). */
  notIncludes?: InputMaybe<Scalars['String']['input']>;
  /** Does not contain the specified string (case-insensitive). */
  notIncludesInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Does not match the specified pattern (case-sensitive). An underscore (_) matches any single character; a percent sign (%) matches any sequence of zero or more characters. */
  notLike?: InputMaybe<Scalars['String']['input']>;
  /** Does not match the specified pattern (case-insensitive). An underscore (_) matches any single character; a percent sign (%) matches any sequence of zero or more characters. */
  notLikeInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Does not start with the specified string (case-sensitive). */
  notStartsWith?: InputMaybe<Scalars['String']['input']>;
  /** Does not start with the specified string (case-insensitive). */
  notStartsWithInsensitive?: InputMaybe<Scalars['String']['input']>;
  /** Starts with the specified string (case-sensitive). */
  startsWith?: InputMaybe<Scalars['String']['input']>;
  /** Starts with the specified string (case-insensitive). */
  startsWithInsensitive?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `subscribeFeed` mutation. */
export type SubscribeFeedInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  feedSlug?: InputMaybe<Scalars['String']['input']>;
};

/** The output of our `subscribeFeed` mutation. */
export type SubscribeFeedPayload = {
  __typename?: 'SubscribeFeedPayload';
  /**
   * The exact same `clientMutationId` that was provided in the mutation input,
   * unchanged and unused. May be used by a client to track mutations.
   */
  clientMutationId?: Maybe<Scalars['String']['output']>;
  /** Reads a single `Feed` that is related to this `PlayerSubscription`. */
  feed?: Maybe<Feed>;
  /** Reads a single `Player` that is related to this `PlayerSubscription`. */
  player?: Maybe<Player>;
  playerSubscription?: Maybe<PlayerSubscription>;
  /** An edge for our `PlayerSubscription`. May be used by Relay 1. */
  playerSubscriptionEdge?: Maybe<PlayerSubscriptionsEdge>;
  /** Our root query field type. Allows us to run any query from our mutation payload. */
  query?: Maybe<Query>;
};


/** The output of our `subscribeFeed` mutation. */
export type SubscribeFeedPayloadPlayerSubscriptionEdgeArgs = {
  orderBy?: InputMaybe<Array<PlayerSubscriptionsOrderBy>>;
};

/** The root subscription type: contains realtime events you can subscribe to with the `subscription` operation. */
export type Subscription = {
  __typename?: 'Subscription';
  listen: ListenPayload;
};


/** The root subscription type: contains realtime events you can subscribe to with the `subscription` operation. */
export type SubscriptionListenArgs = {
  topic: Scalars['String']['input'];
};

export type AgentFieldsFragment = { __typename?: 'Player', nodeId: string, id: any, username: string, meta?: any | null, position?: any | null };

export type MarkerFieldsFragment = { __typename?: 'Marker', nodeId: string, id: any, type?: string | null, props?: any | null, playerMarkers: { __typename?: 'PlayerMarkersConnection', nodes: Array<{ __typename?: 'PlayerMarker', playerId: any }> } };

export type GetOfficeQueryVariables = Exact<{ [key: string]: never; }>;


export type GetOfficeQuery = { __typename?: 'Query', players?: { __typename?: 'PlayersConnection', nodes: Array<{ __typename?: 'Player', nodeId: string, id: any, username: string, meta?: any | null, position?: any | null }> } | null, markers?: { __typename?: 'MarkersConnection', nodes: Array<{ __typename?: 'Marker', nodeId: string, id: any, type?: string | null, props?: any | null, playerMarkers: { __typename?: 'PlayerMarkersConnection', nodes: Array<{ __typename?: 'PlayerMarker', playerId: any }> } }> } | null };

export type MarkerUpdatesSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type MarkerUpdatesSubscription = { __typename?: 'Subscription', listen: { __typename?: 'ListenPayload', relatedNode?: { __typename?: 'Feed' } | { __typename?: 'FeedItem' } | { __typename?: 'Item' } | { __typename?: 'Marker', nodeId: string, id: any, type?: string | null, props?: any | null, playerMarkers: { __typename?: 'PlayerMarkersConnection', nodes: Array<{ __typename?: 'PlayerMarker', playerId: any }> } } | { __typename?: 'Pet' } | { __typename?: 'Player' } | { __typename?: 'PlayerMarker' } | { __typename?: 'PlayerPet' } | { __typename?: 'PlayerSubscription' } | { __typename?: 'Query' } | null } };

export type PlayerUpdatesSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type PlayerUpdatesSubscription = { __typename?: 'Subscription', listen: { __typename?: 'ListenPayload', relatedNode?: { __typename?: 'Feed' } | { __typename?: 'FeedItem' } | { __typename?: 'Item' } | { __typename?: 'Marker' } | { __typename?: 'Pet' } | { __typename?: 'Player', nodeId: string, id: any, username: string, meta?: any | null, position?: any | null, providerId?: string | null } | { __typename?: 'PlayerMarker' } | { __typename?: 'PlayerPet' } | { __typename?: 'PlayerSubscription' } | { __typename?: 'Query' } | null } };

export const AgentFieldsFragmentDoc = gql`
    fragment AgentFields on Player {
  nodeId
  id
  username
  meta
  position
}
    `;
export const MarkerFieldsFragmentDoc = gql`
    fragment MarkerFields on Marker {
  nodeId
  id
  type
  props
  playerMarkers {
    nodes {
      playerId
    }
  }
}
    `;
export const GetOfficeDocument = gql`
    query GetOffice {
  players(filter: {providerId: {startsWith: "worktrail:"}}) {
    nodes {
      ...AgentFields
    }
  }
  markers {
    nodes {
      ...MarkerFields
    }
  }
}
    ${AgentFieldsFragmentDoc}
${MarkerFieldsFragmentDoc}`;

/**
 * __useGetOfficeQuery__
 *
 * To run a query within a React component, call `useGetOfficeQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetOfficeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetOfficeQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetOfficeQuery(baseOptions?: Apollo.QueryHookOptions<GetOfficeQuery, GetOfficeQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetOfficeQuery, GetOfficeQueryVariables>(GetOfficeDocument, options);
      }
export function useGetOfficeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetOfficeQuery, GetOfficeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetOfficeQuery, GetOfficeQueryVariables>(GetOfficeDocument, options);
        }
export function useGetOfficeSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetOfficeQuery, GetOfficeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetOfficeQuery, GetOfficeQueryVariables>(GetOfficeDocument, options);
        }
export type GetOfficeQueryHookResult = ReturnType<typeof useGetOfficeQuery>;
export type GetOfficeLazyQueryHookResult = ReturnType<typeof useGetOfficeLazyQuery>;
export type GetOfficeSuspenseQueryHookResult = ReturnType<typeof useGetOfficeSuspenseQuery>;
export type GetOfficeQueryResult = Apollo.QueryResult<GetOfficeQuery, GetOfficeQueryVariables>;
export const MarkerUpdatesDocument = gql`
    subscription MarkerUpdates {
  listen(topic: "marker_updated") {
    relatedNode {
      ... on Marker {
        nodeId
        id
        type
        props
        playerMarkers {
          nodes {
            playerId
          }
        }
      }
    }
  }
}
    `;

/**
 * __useMarkerUpdatesSubscription__
 *
 * To run a query within a React component, call `useMarkerUpdatesSubscription` and pass it any options that fit your needs.
 * When your component renders, `useMarkerUpdatesSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMarkerUpdatesSubscription({
 *   variables: {
 *   },
 * });
 */
export function useMarkerUpdatesSubscription(baseOptions?: Apollo.SubscriptionHookOptions<MarkerUpdatesSubscription, MarkerUpdatesSubscriptionVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useSubscription<MarkerUpdatesSubscription, MarkerUpdatesSubscriptionVariables>(MarkerUpdatesDocument, options);
      }
export type MarkerUpdatesSubscriptionHookResult = ReturnType<typeof useMarkerUpdatesSubscription>;
export type MarkerUpdatesSubscriptionResult = Apollo.SubscriptionResult<MarkerUpdatesSubscription>;
export const PlayerUpdatesDocument = gql`
    subscription PlayerUpdates {
  listen(topic: "player_updated") {
    relatedNode {
      ... on Player {
        nodeId
        id
        username
        meta
        position
        providerId
      }
    }
  }
}
    `;

/**
 * __usePlayerUpdatesSubscription__
 *
 * To run a query within a React component, call `usePlayerUpdatesSubscription` and pass it any options that fit your needs.
 * When your component renders, `usePlayerUpdatesSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePlayerUpdatesSubscription({
 *   variables: {
 *   },
 * });
 */
export function usePlayerUpdatesSubscription(baseOptions?: Apollo.SubscriptionHookOptions<PlayerUpdatesSubscription, PlayerUpdatesSubscriptionVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useSubscription<PlayerUpdatesSubscription, PlayerUpdatesSubscriptionVariables>(PlayerUpdatesDocument, options);
      }
export type PlayerUpdatesSubscriptionHookResult = ReturnType<typeof usePlayerUpdatesSubscription>;
export type PlayerUpdatesSubscriptionResult = Apollo.SubscriptionResult<PlayerUpdatesSubscription>;