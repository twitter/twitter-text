// Copyright 2018 Twitter, Inc.
// Licensed under the Apache License, Version 2.0
// http://www.apache.org/licenses/LICENSE-2.0

import autoLinkEntities from './autoLinkEntities';
import modifyIndicesFromUnicodeToUTF16 from './modifyIndicesFromUnicodeToUTF16';

export default function(text, json, options) {
  const entities = [];
  for (const key in json) {
    for (const original of [].concat(json[key])) {
      const entity = { ...original, indices: original.indices.slice() };
      if (key === 'user_mentions') {
        entity.screenName = entity.screen_name;
      } else if (key === 'hashtags') {
        entity.hashtag = entity.text;
      } else if (key === 'symbols') {
        entity.cashtag = entity.text;
      }
      entities.push(entity);
    }
  }

  // modify indices to UTF-16
  modifyIndicesFromUnicodeToUTF16(text, entities);

  return autoLinkEntities(text, entities, options);
}
