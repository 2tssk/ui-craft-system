# adapters/godot-4/ui_theme_loader.gd
# Loads compiled dist/tokens/tokens.godot.json and builds StyleBoxFlat dynamically
extends Node

func load_tokens(path := "res://dist/tokens/tokens.godot.json") -> Dictionary:
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		push_warning("Could not open tokens file: " + path)
		return {}
	var parsed = JSON.parse_string(file.get_as_text())
	return parsed if typeof(parsed) == TYPE_DICTIONARY else {}

func build_card_style(tokens: Dictionary, mode := "dark") -> StyleBoxFlat:
	var box := StyleBoxFlat.new()
	var sem: Dictionary = tokens.get("semantic", {}).get(mode, {})
	box.bg_color = Color.html(sem.get("surface.card", "#111827"))
	box.border_color = Color.html(sem.get("border.subtle", "#1f2937"))
	box.set_border_width_all(1)
	box.set_corner_radius_all(16)
	box.content_margin_left = 16
	box.content_margin_right = 16
	box.content_margin_top = 16
	box.content_margin_bottom = 16
	return box

func build_hp_color(tokens: Dictionary, ratio: float) -> Color:
	var game: Dictionary = tokens.get("semantic", {}).get("game", {})
	if ratio < 0.3:
		return Color.html(game.get("hp.low", "#f43f5e"))
	elif ratio < 0.6:
		return Color.html(game.get("hp.mid", "#f59e0b"))
	return Color.html(game.get("hp.high", "#10b981"))
