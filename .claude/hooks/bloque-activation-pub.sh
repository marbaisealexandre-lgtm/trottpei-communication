#!/usr/bin/env bash
# Garde-fou TROTT'PÉI : aucune pub n'est activée (dépense réelle) par Claude.
# Bloque tout appel PlugKit qui passe une campagne, un ensemble ou une pub en ACTIVE,
# et tout boost de post. Alex active lui-même, ou donne son go dans une session.
input=$(cat)
tool=$(printf '%s' "$input" | jq -r '.tool_name // ""')
status=$(printf '%s' "$input" | jq -r '.tool_input.status // ""')
case "$tool" in
  mcp__PlugKit__boost_post)
    reason="Boost = dépense : seul Alex peut le lancer." ;;
  mcp__PlugKit__update_campaign|mcp__PlugKit__update_ad_set|mcp__PlugKit__update_ad|mcp__PlugKit__create_campaign|mcp__PlugKit__create_ad_set|mcp__PlugKit__create_ad)
    if [ "$status" = "ACTIVE" ]; then
      reason="Activer une pub = dépense : seul Alex peut le faire. Crée ou laisse-la en PAUSED."
    fi ;;
esac
if [ -n "${reason:-}" ]; then
  jq -n --arg r "$reason" '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$r}}'
fi
exit 0
